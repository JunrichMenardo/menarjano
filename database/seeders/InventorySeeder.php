<?php

namespace Database\Seeders;

use App\Models\Inventory;
use App\Models\Product;
use App\Models\Warehouse;
use Illuminate\Database\Seeder;

class InventorySeeder extends Seeder
{
    public function run()
    {
        $products = Product::all();
        $warehouses = Warehouse::all();

        foreach ($products as $product) {
            foreach ($warehouses as $warehouse) {
                // Generate random stock levels
                $baseQty = rand(50, 200);
                $variance = rand(-20, 20);
                $current_quantity = max(0, $baseQty + $variance);

                // Some products in some warehouses may have low stock
                $reorder_level = rand(10, 30);
                if (rand(1, 10) === 1) {
                    $current_quantity = rand(3, 8); // Low stock scenario
                }

                Inventory::create([
                    'product_id' => $product->id,
                    'warehouse_id' => $warehouse->id,
                    'current_quantity' => $current_quantity,
                    'reorder_level' => $reorder_level,
                ]);
            }
        }
    }
}
