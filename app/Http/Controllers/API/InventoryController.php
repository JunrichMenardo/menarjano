<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Inventory;
use App\Models\Product;
use App\Models\Warehouse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class InventoryController extends Controller
{
    public function index(Request $request)
    {
        $query = Inventory::query()->with(['product.category', 'warehouse']);

        if ($request->has('warehouse_id')) {
            $query->where('warehouse_id', $request->warehouse_id);
        }

        if ($request->has('product_id')) {
            $query->where('product_id', $request->product_id);
        }

        if ($request->has('search')) {
            $search = $request->search;
            $query->whereHas('product', function ($q) use ($search) {
                $q->where('product_name', 'like', '%' . $search . '%')
                    ->orWhere('sku', 'like', '%' . $search . '%');
            });
        }

        $inventory = $query->orderBy('id')
            ->paginate($request->per_page ?? 15);

        return response()->json($inventory);
    }

    public function show(Inventory $inventory)
    {
        return response()->json($inventory->load(['product', 'warehouse']));
    }

    public function adjust(Request $request, Inventory $inventory)
    {
        $validator = Validator::make($request->all(), [
            'current_quantity' => 'required|integer|min:0',
            'notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        DB::transaction(function () use ($request, $inventory) {
            $stockBefore = $inventory->current_quantity;
            $inventory->current_quantity = $request->current_quantity;
            $inventory->save();

            // Create transaction record
            $inventory->product->transactions()->create([
                'warehouse_id' => $inventory->warehouse_id,
                'user_id' => auth()->id(),
                'transaction_type' => 'adjustment',
                'quantity' => $request->current_quantity - $stockBefore,
                'stock_before' => $stockBefore,
                'stock_after' => $request->current_quantity,
                'notes' => $request->notes,
            ]);
        });

        return response()->json($inventory->load(['product', 'warehouse']));
    }

    public function transfer(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'product_id' => 'required|exists:products,id',
            'from_warehouse_id' => 'required|exists:warehouses,id',
            'to_warehouse_id' => 'required|exists:warehouses,id',
            'quantity' => 'required|integer|min:1',
            'notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        if ($request->from_warehouse_id == $request->to_warehouse_id) {
            return response()->json(['message' => 'Source and destination warehouses cannot be the same'], 422);
        }

        $fromInventory = Inventory::firstOrCreate(
            ['product_id' => $request->product_id, 'warehouse_id' => $request->from_warehouse_id],
            ['current_quantity' => 0, 'reorder_level' => 10]
        );

        if ($fromInventory->current_quantity < $request->quantity) {
            return response()->json(['message' => 'Insufficient stock in source warehouse'], 422);
        }

        $toInventory = Inventory::firstOrCreate(
            ['product_id' => $request->product_id, 'warehouse_id' => $request->to_warehouse_id],
            ['current_quantity' => 0, 'reorder_level' => 10]
        );

        DB::transaction(function () use ($request, $fromInventory, $toInventory) {
            // Deduct from source
            $stockBeforeFrom = $fromInventory->current_quantity;
            $fromInventory->current_quantity -= $request->quantity;
            $fromInventory->save();

            $fromInventory->product->transactions()->create([
                'warehouse_id' => $fromInventory->warehouse_id,
                'user_id' => auth()->id(),
                'transaction_type' => 'transfer',
                'quantity' => -$request->quantity,
                'stock_before' => $stockBeforeFrom,
                'stock_after' => $fromInventory->current_quantity,
                'notes' => 'Transfer to warehouse #' . $request->to_warehouse_id . ': ' . $request->notes,
            ]);

            // Add to destination
            $stockBeforeTo = $toInventory->current_quantity;
            $toInventory->current_quantity += $request->quantity;
            $toInventory->save();

            $toInventory->product->transactions()->create([
                'warehouse_id' => $toInventory->warehouse_id,
                'user_id' => auth()->id(),
                'transaction_type' => 'transfer',
                'quantity' => $request->quantity,
                'stock_before' => $stockBeforeTo,
                'stock_after' => $toInventory->current_quantity,
                'notes' => 'Transfer from warehouse #' . $request->from_warehouse_id . ': ' . $request->notes,
            ]);
        });

        return response()->json([
            'message' => 'Transfer completed successfully',
            'from_inventory' => $fromInventory->fresh(),
            'to_inventory' => $toInventory->fresh(),
        ]);
    }

    public function byProduct(Product $product)
    {
        $inventory = Inventory::where('product_id', $product->id)
            ->with('warehouse')
            ->get();

        return response()->json($inventory);
    }

    public function byWarehouse(Warehouse $warehouse)
    {
        $inventory = Inventory::where('warehouse_id', $warehouse->id)
            ->with('product.category')
            ->get();

        return response()->json($inventory);
    }
}
