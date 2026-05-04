<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run()
    {
        $categories = [
            ['category_name' => 'Electronics'],
            ['category_name' => 'Clothing'],
            ['category_name' => 'Food & Beverages'],
            ['category_name' => 'Home & Garden'],
            ['category_name' => 'Sports & Outdoors'],
            ['category_name' => 'Books & Media'],
            ['category_name' => 'Health & Beauty'],
            ['category_name' => 'Toys & Games'],
        ];

        foreach ($categories as $category) {
            Category::create($category);
        }
    }
}
