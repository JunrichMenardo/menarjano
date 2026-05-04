<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Inventory;
use App\Models\Product;
use App\Models\Purchase;
use App\Models\Sale;
use App\Models\Supplier;
use App\Models\Transaction;
use App\Models\Warehouse;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function stats()
    {
        $today = Carbon::today();
        $startOfMonth = Carbon::now()->startOfMonth();
        $startOfYear = Carbon::now()->startOfYear();

        $stats = [
            'total_products' => Product::count(),
            'total_categories' => Category::count(),
            'total_suppliers' => Supplier::count(),
            'total_warehouses' => Warehouse::count(),

            'today_purchases' => Purchase::whereDate('purchase_date', $today)->sum(DB::raw('quantity * purchase_price')),
            'today_sales' => Sale::whereDate('sale_date', $today)->sum(DB::raw('quantity * sale_price')),

            'month_purchases' => Purchase::where('purchase_date', '>=', $startOfMonth)->sum(DB::raw('quantity * purchase_price')),
            'month_sales' => Sale::where('sale_date', '>=', $startOfMonth)->sum(DB::raw('quantity * sale_price')),

            'year_purchases' => Purchase::where('purchase_date', '>=', $startOfYear)->sum(DB::raw('quantity * purchase_price')),
            'year_sales' => Sale::where('sale_date', '>=', $startOfYear)->sum(DB::raw('quantity * sale_price')),

            'low_stock_count' => Inventory::whereRaw('current_quantity <= reorder_level')->count(),

            'total_inventory_value' => Inventory::sum(DB::raw('current_quantity * reorder_level')), // Using reorder_level as placeholder
        ];

        return response()->json($stats);
    }

    public function lowStock()
    {
        $inventory = Inventory::with(['product', 'warehouse'])
            ->whereRaw('current_quantity <= reorder_level')
            ->take(10)
            ->get();

        return response()->json($inventory);
    }

    public function recentTransactions()
    {
        $transactions = Transaction::with(['product', 'warehouse', 'user'])
            ->orderBy('created_at', 'desc')
            ->take(10)
            ->get();

        return response()->json($transactions);
    }

    public function salesChart(Request $request)
    {
        $days = $request->get('days', 30);
        $endDate = Carbon::now();
        $startDate = Carbon::now()->subDays($days);

        $sales = Sale::whereBetween('sale_date', [$startDate, $endDate])
            ->select(
                DB::raw('DATE(sale_date) as date'),
                DB::raw('SUM(quantity * sale_price) as total')
            )
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        return response()->json($sales);
    }

    public function purchasesChart(Request $request)
    {
        $days = $request->get('days', 30);
        $endDate = Carbon::now();
        $startDate = Carbon::now()->subDays($days);

        $purchases = Purchase::whereBetween('purchase_date', [$startDate, $endDate])
            ->select(
                DB::raw('DATE(purchase_date) as date'),
                DB::raw('SUM(quantity * purchase_price) as total')
            )
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        return response()->json($purchases);
    }

    public function inventoryByWarehouse()
    {
        $inventory = Warehouse::withCount(['inventory as total_items' => function ($query) {
            $query->select(DB::raw('SUM(current_quantity)'));
        }])
            ->with(['inventory' => function ($query) {
                $query->select('warehouse_id', DB::raw('SUM(current_quantity) as total_quantity'))
                    ->groupBy('warehouse_id');
            }])
            ->get();

        return response()->json($inventory);
    }

    public function topProducts()
    {
        $topProducts = Sale::join('products', 'sales.product_id', '=', 'products.id')
            ->select(
                'products.id',
                'products.product_name',
                'products.sku',
                DB::raw('SUM(sales.quantity) as total_sold'),
                DB::raw('SUM(sales.quantity * sales.sale_price) as total_revenue')
            )
            ->groupBy('products.id', 'products.product_name', 'products.sku')
            ->orderByDesc('total_sold')
            ->take(10)
            ->get();

        return response()->json($topProducts);
    }
}
