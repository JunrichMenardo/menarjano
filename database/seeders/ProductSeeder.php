<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run()
    {
        $products = [
            // Electronics
            ['product_name' => 'Smartphone X1', 'product_brand' => 'TechCorp', 'sku' => 'ELEC-001', 'category_id' => 1, 'supplier_id' => 1],
            ['product_name' => 'Laptop Pro', 'product_brand' => 'TechCorp', 'sku' => 'ELEC-002', 'category_id' => 1, 'supplier_id' => 1],
            ['product_name' => 'Wireless Earbuds', 'product_brand' => 'AudioMax', 'sku' => 'ELEC-003', 'category_id' => 1, 'supplier_id' => 1],
            ['product_name' => 'Smart Watch', 'product_brand' => 'TechCorp', 'sku' => 'ELEC-004', 'category_id' => 1, 'supplier_id' => 1],
            ['product_name' => 'Tablet 10"', 'product_brand' => 'TechCorp', 'sku' => 'ELEC-005', 'category_id' => 1, 'supplier_id' => 1],

            // Clothing
            ['product_name' => 'T-Shirt Basic', 'product_brand' => 'FashionCo', 'sku' => 'CLTH-001', 'category_id' => 2, 'supplier_id' => 2],
            ['product_name' => 'Jeans Classic', 'product_brand' => 'DenimWorks', 'sku' => 'CLTH-002', 'category_id' => 2, 'supplier_id' => 2],
            ['product_name' => 'Hoodie Premium', 'product_brand' => 'FashionCo', 'sku' => 'CLTH-003', 'category_id' => 2, 'supplier_id' => 2],
            ['product_name' => 'Running Shoes', 'product_brand' => 'SportMax', 'sku' => 'CLTH-004', 'category_id' => 2, 'supplier_id' => 2],

            // Food & Beverages
            ['product_name' => 'Organic Coffee Beans', 'product_brand' => 'BeanRoast', 'sku' => 'FOOD-001', 'category_id' => 3, 'supplier_id' => 3],
            ['product_name' => 'Green Tea Set', 'product_brand' => 'TeaGarden', 'sku' => 'FOOD-002', 'category_id' => 3, 'supplier_id' => 3],
            ['product_name' => 'Honey Jar 500g', 'product_brand' => 'NatureSweet', 'sku' => 'FOOD-003', 'category_id' => 3, 'supplier_id' => 3],

            // Home & Garden
            ['product_name' => 'LED Desk Lamp', 'product_brand' => 'LightWorks', 'sku' => 'HOME-001', 'category_id' => 4, 'supplier_id' => 4],
            ['product_name' => 'Garden Tool Set', 'product_brand' => 'GardenPro', 'sku' => 'HOME-002', 'category_id' => 4, 'supplier_id' => 4],
            ['product_name' => 'Storage Containers Set', 'product_brand' => 'HomeOrg', 'sku' => 'HOME-003', 'category_id' => 4, 'supplier_id' => 4],

            // Sports & Outdoors
            ['product_name' => 'Yoga Mat', 'product_brand' => 'FitGear', 'sku' => 'SPRT-001', 'category_id' => 5, 'supplier_id' => 5],
            ['product_name' => 'Resistance Bands', 'product_brand' => 'FitGear', 'sku' => 'SPRT-002', 'category_id' => 5, 'supplier_id' => 5],
            ['product_name' => 'Water Bottle 1L', 'product_brand' => 'HydroMax', 'sku' => 'SPRT-003', 'category_id' => 5, 'supplier_id' => 5],

            // Books & Media
            ['product_name' => 'Programming Guide', 'product_brand' => 'CodePress', 'sku' => 'BOOK-001', 'category_id' => 6, 'supplier_id' => 2],
            ['product_name' => 'Business Strategy Book', 'product_brand' => 'BizPress', 'sku' => 'BOOK-002', 'category_id' => 6, 'supplier_id' => 2],

            // Health & Beauty
            ['product_name' => 'Face Moisturizer', 'product_brand' => 'SkinCare Pro', 'sku' => 'HLTH-001', 'category_id' => 7, 'supplier_id' => 3],
            ['product_name' => 'Vitamin C Serum', 'product_brand' => 'SkinCare Pro', 'sku' => 'HLTH-002', 'category_id' => 7, 'supplier_id' => 3],

            // Toys & Games
            ['product_name' => 'Board Game Classic', 'product_brand' => 'GameMaster', 'sku' => 'TOYS-001', 'category_id' => 8, 'supplier_id' => 4],
            ['product_name' => 'Puzzle 1000pcs', 'product_brand' => 'PuzzleWorld', 'sku' => 'TOYS-002', 'category_id' => 8, 'supplier_id' => 4],
        ];

        foreach ($products as $product) {
            $product['description'] = 'High quality ' . $product['product_name'] . ' for your needs';
            Product::create($product);
        }
    }
}
