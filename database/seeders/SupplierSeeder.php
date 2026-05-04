<?php

namespace Database\Seeders;

use App\Models\Supplier;
use Illuminate\Database\Seeder;

class SupplierSeeder extends Seeder
{
    public function run()
    {
        $suppliers = [
            [
                'supplier_name' => 'TechCorp Industries',
                'contact_info' => 'orders@techcorp.com',
                'phone' => '+1-555-0101',
            ],
            [
                'supplier_name' => 'Global Supplies Co.',
                'contact_info' => 'sales@globalsupplies.com',
                'phone' => '+1-555-0102',
            ],
            [
                'supplier_name' => 'Premium Goods Ltd.',
                'contact_info' => 'contact@premiumgoods.com',
                'phone' => '+1-555-0103',
            ],
            [
                'supplier_name' => 'FastTrack Logistics',
                'contact_info' => 'orders@fasttrack.com',
                'phone' => '+1-555-0104',
            ],
            [
                'supplier_name' => 'EcoFriendly Products',
                'contact_info' => 'info@ecofriendly.com',
                'phone' => '+1-555-0105',
            ],
        ];

        foreach ($suppliers as $supplier) {
            Supplier::create($supplier);
        }
    }
}
