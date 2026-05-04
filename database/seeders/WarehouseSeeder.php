<?php

namespace Database\Seeders;

use App\Models\Warehouse;
use Illuminate\Database\Seeder;

class WarehouseSeeder extends Seeder
{
    public function run()
    {
        $warehouses = [
            [
                'warehouse_name' => 'Main Warehouse',
                'location' => '1000 Industrial Blvd, Central City',
            ],
            [
                'warehouse_name' => 'North Distribution Center',
                'location' => '2000 North Parkway, Northern Town',
            ],
            [
                'warehouse_name' => 'South Storage Facility',
                'location' => '3000 South Street, Southern City',
            ],
            [
                'warehouse_name' => 'East Coast Depot',
                'location' => '4000 Eastern Ave, Eastern Port',
            ],
        ];

        foreach ($warehouses as $warehouse) {
            Warehouse::create($warehouse);
        }
    }
}
