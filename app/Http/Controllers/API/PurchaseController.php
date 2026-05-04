<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Inventory;
use App\Models\Purchase;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class PurchaseController extends Controller
{
    public function index(Request $request)
    {
        $query = Purchase::query()->with(['product', 'supplier', 'warehouse']);

        if ($request->has('search')) {
            $search = $request->search;
            $query->whereHas('product', function ($q) use ($search) {
                $q->where('product_name', 'like', '%' . $search . '%');
            });
        }

        if ($request->has('supplier_id')) {
            $query->where('supplier_id', $request->supplier_id);
        }

        if ($request->has('date_from')) {
            $query->where('purchase_date', '>=', $request->date_from);
        }

        if ($request->has('date_to')) {
            $query->where('purchase_date', '<=', $request->date_to);
        }

        $purchases = $query->orderBy('purchase_date', 'desc')
            ->paginate($request->per_page ?? 15);

        return response()->json($purchases);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'product_id' => 'required|exists:products,id',
            'supplier_id' => 'required|exists:suppliers,id',
            'warehouse_id' => 'required|exists:warehouses,id',
            'quantity' => 'required|integer|min:1',
            'purchase_price' => 'required|numeric|min:0',
            'purchase_date' => 'required|date',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $purchase = DB::transaction(function () use ($request) {
            // Create purchase record
            $purchase = Purchase::create([
                'product_id' => $request->product_id,
                'supplier_id' => $request->supplier_id,
                'warehouse_id' => $request->warehouse_id,
                'quantity' => $request->quantity,
                'purchase_price' => $request->purchase_price,
                'purchase_date' => $request->purchase_date,
            ]);

            // Update inventory
            $inventory = Inventory::firstOrCreate(
                ['product_id' => $request->product_id, 'warehouse_id' => $request->warehouse_id],
                ['current_quantity' => 0, 'reorder_level' => 10]
            );

            $stockBefore = $inventory->current_quantity;
            $inventory->current_quantity += $request->quantity;
            $inventory->save();

            // Create transaction record
            $purchase->product->transactions()->create([
                'warehouse_id' => $request->warehouse_id,
                'user_id' => auth()->id(),
                'transaction_type' => 'purchase',
                'quantity' => $request->quantity,
                'stock_before' => $stockBefore,
                'stock_after' => $inventory->current_quantity,
                'reference_type' => 'purchase',
                'reference_id' => $purchase->id,
                'notes' => 'Purchase recorded',
            ]);

            return $purchase;
        });

        return response()->json($purchase->load(['product', 'supplier', 'warehouse']), 201);
    }

    public function show(Purchase $purchase)
    {
        return response()->json($purchase->load(['product', 'supplier', 'warehouse']));
    }

    public function update(Request $request, Purchase $purchase)
    {
        $validator = Validator::make($request->all(), [
            'product_id' => 'required|exists:products,id',
            'supplier_id' => 'required|exists:suppliers,id',
            'warehouse_id' => 'required|exists:warehouses,id',
            'quantity' => 'required|integer|min:1',
            'purchase_price' => 'required|numeric|min:0',
            'purchase_date' => 'required|date',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        DB::transaction(function () use ($request, $purchase) {
            // Revert old inventory
            $oldInventory = Inventory::where('product_id', $purchase->product_id)
                ->where('warehouse_id', $purchase->warehouse_id)
                ->first();

            if ($oldInventory) {
                $oldInventory->current_quantity -= $purchase->quantity;
                $oldInventory->save();
            }

            // Update purchase
            $purchase->update($request->all());

            // Update new inventory
            $newInventory = Inventory::firstOrCreate(
                ['product_id' => $request->product_id, 'warehouse_id' => $request->warehouse_id],
                ['current_quantity' => 0, 'reorder_level' => 10]
            );

            $stockBefore = $newInventory->current_quantity;
            $newInventory->current_quantity += $request->quantity;
            $newInventory->save();

            // Create transaction record
            $purchase->product->transactions()->create([
                'warehouse_id' => $request->warehouse_id,
                'user_id' => auth()->id(),
                'transaction_type' => 'adjustment',
                'quantity' => $request->quantity - $purchase->getOriginal('quantity'),
                'stock_before' => $stockBefore,
                'stock_after' => $newInventory->current_quantity,
                'reference_type' => 'purchase',
                'reference_id' => $purchase->id,
                'notes' => 'Purchase updated',
            ]);
        });

        return response()->json($purchase->load(['product', 'supplier', 'warehouse']));
    }

    public function destroy(Purchase $purchase)
    {
        DB::transaction(function () use ($purchase) {
            // Revert inventory
            $inventory = Inventory::where('product_id', $purchase->product_id)
                ->where('warehouse_id', $purchase->warehouse_id)
                ->first();

            if ($inventory) {
                $inventory->current_quantity -= $purchase->quantity;
                $inventory->save();
            }

            // Create transaction record
            $purchase->product->transactions()->create([
                'warehouse_id' => $purchase->warehouse_id,
                'user_id' => auth()->id(),
                'transaction_type' => 'adjustment',
                'quantity' => -$purchase->quantity,
                'stock_before' => $inventory ? $inventory->current_quantity + $purchase->quantity : 0,
                'stock_after' => $inventory ? $inventory->current_quantity : 0,
                'notes' => 'Purchase deleted',
            ]);

            $purchase->delete();
        });

        return response()->json(['message' => 'Purchase deleted successfully']);
    }
}
