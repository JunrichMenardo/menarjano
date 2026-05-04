<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Inventory;
use App\Models\Sale;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class SaleController extends Controller
{
    public function index(Request $request)
    {
        $query = Sale::query()->with(['product', 'user', 'warehouse']);

        if ($request->has('search')) {
            $search = $request->search;
            $query->whereHas('product', function ($q) use ($search) {
                $q->where('product_name', 'like', '%' . $search . '%');
            });
        }

        if ($request->has('date_from')) {
            $query->where('sale_date', '>=', $request->date_from);
        }

        if ($request->has('date_to')) {
            $query->where('sale_date', '<=', $request->date_to);
        }

        $sales = $query->orderBy('sale_date', 'desc')
            ->paginate($request->per_page ?? 15);

        return response()->json($sales);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'product_id' => 'required|exists:products,id',
            'warehouse_id' => 'required|exists:warehouses,id',
            'quantity' => 'required|integer|min:1',
            'sale_price' => 'required|numeric|min:0',
            'sale_date' => 'required|date',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        // Check stock availability
        $inventory = Inventory::where('product_id', $request->product_id)
            ->where('warehouse_id', $request->warehouse_id)
            ->first();

        $availableQty = $inventory ? $inventory->current_quantity : 0;

        if ($availableQty < $request->quantity) {
            return response()->json([
                'message' => 'Insufficient stock for product in selected warehouse',
                'available' => $availableQty,
                'requested' => $request->quantity,
            ], 422);
        }

        $sale = DB::transaction(function () use ($request) {
            // Create sale record
            $sale = Sale::create([
                'product_id' => $request->product_id,
                'user_id' => auth()->id(),
                'warehouse_id' => $request->warehouse_id,
                'quantity' => $request->quantity,
                'sale_price' => $request->sale_price,
                'sale_date' => $request->sale_date,
            ]);

            // Update inventory
            $inventory = Inventory::where('product_id', $request->product_id)
                ->where('warehouse_id', $request->warehouse_id)
                ->first();

            $stockBefore = $inventory->current_quantity;
            $inventory->current_quantity -= $request->quantity;
            $inventory->save();

            // Create transaction record
            $sale->product->transactions()->create([
                'warehouse_id' => $request->warehouse_id,
                'user_id' => auth()->id(),
                'transaction_type' => 'sale',
                'quantity' => -$request->quantity,
                'stock_before' => $stockBefore,
                'stock_after' => $inventory->current_quantity,
                'reference_type' => 'sale',
                'reference_id' => $sale->id,
                'notes' => 'Sale recorded',
            ]);

            return $sale;
        });

        return response()->json($sale->load(['product', 'user', 'warehouse']), 201);
    }

    public function show(Sale $sale)
    {
        return response()->json($sale->load(['product', 'user', 'warehouse']));
    }

    public function update(Request $request, Sale $sale)
    {
        $validator = Validator::make($request->all(), [
            'product_id' => 'required|exists:products,id',
            'warehouse_id' => 'required|exists:warehouses,id',
            'quantity' => 'required|integer|min:1',
            'sale_price' => 'required|numeric|min:0',
            'sale_date' => 'required|date',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        DB::transaction(function () use ($request, $sale) {
            // Revert old inventory
            $oldInventory = Inventory::where('product_id', $sale->product_id)
                ->where('warehouse_id', $sale->warehouse_id)
                ->first();

            if ($oldInventory) {
                $oldInventory->current_quantity += $sale->quantity;
                $oldInventory->save();
            }

            // Check new stock availability
            $newInventory = Inventory::where('product_id', $request->product_id)
                ->where('warehouse_id', $request->warehouse_id)
                ->first();

            $availableQty = $newInventory ? $newInventory->current_quantity : 0;

            if ($availableQty < $request->quantity) {
                throw new \Exception('Insufficient stock for product in selected warehouse');
            }

            // Update sale
            $sale->update($request->all());

            // Update new inventory
            $stockBefore = $newInventory->current_quantity;
            $newInventory->current_quantity -= $request->quantity;
            $newInventory->save();

            // Create transaction record
            $sale->product->transactions()->create([
                'warehouse_id' => $request->warehouse_id,
                'user_id' => auth()->id(),
                'transaction_type' => 'adjustment',
                'quantity' => $sale->getOriginal('quantity') - $request->quantity,
                'stock_before' => $stockBefore,
                'stock_after' => $newInventory->current_quantity,
                'reference_type' => 'sale',
                'reference_id' => $sale->id,
                'notes' => 'Sale updated',
            ]);
        });

        return response()->json($sale->load(['product', 'user', 'warehouse']));
    }

    public function destroy(Sale $sale)
    {
        DB::transaction(function () use ($sale) {
            // Revert inventory
            $inventory = Inventory::where('product_id', $sale->product_id)
                ->where('warehouse_id', $sale->warehouse_id)
                ->first();

            if ($inventory) {
                $inventory->current_quantity += $sale->quantity;
                $inventory->save();
            }

            // Create transaction record
            $sale->product->transactions()->create([
                'warehouse_id' => $sale->warehouse_id,
                'user_id' => auth()->id(),
                'transaction_type' => 'adjustment',
                'quantity' => $sale->quantity,
                'stock_before' => $inventory ? $inventory->current_quantity - $sale->quantity : 0,
                'stock_after' => $inventory ? $inventory->current_quantity : 0,
                'notes' => 'Sale deleted',
            ]);

            $sale->delete();
        });

        return response()->json(['message' => 'Sale deleted successfully']);
    }
}
