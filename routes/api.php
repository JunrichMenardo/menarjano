<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\SupplierController;
use App\Http\Controllers\Api\WarehouseController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\InventoryController;
use App\Http\Controllers\Api\PurchaseController;
use App\Http\Controllers\Api\SaleController;
use App\Http\Controllers\Api\TransactionController;
use App\Http\Controllers\Api\DashboardController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/update-profile', [AuthController::class, 'updateProfile']);
    Route::post('/change-password', [AuthController::class, 'changePassword']);

    // Admin: User Management
    Route::get('/users', [AuthController::class, 'getUsers']);
    Route::post('/users', [AuthController::class, 'createUser']);
    Route::put('/users/{id}', [AuthController::class, 'updateUser']);
    Route::post('/users/{id}/change-password', [AuthController::class, 'changeUserPassword']);
    Route::delete('/users/{id}', [AuthController::class, 'deleteUser']);

    // Archives (Soft Deleted Items)
    Route::get('/archives/{type}', [App\Http\Controllers\Api\ArchiveController::class, 'index']);
    Route::post('/archives/{type}/{id}/restore', [App\Http\Controllers\Api\ArchiveController::class, 'restore']);
    Route::delete('/archives/{type}/{id}/force', [App\Http\Controllers\Api\ArchiveController::class, 'forceDelete']);

    // Dashboard
    Route::get('/dashboard/stats', [DashboardController::class, 'stats']);
    Route::get('/dashboard/recent-transactions', [DashboardController::class, 'recentTransactions']);
    Route::get('/dashboard/low-stock', [DashboardController::class, 'lowStock']);
    Route::get('/dashboard/sales-chart', [DashboardController::class, 'salesChart']);
    Route::get('/dashboard/purchases-chart', [DashboardController::class, 'purchasesChart']);
    Route::get('/dashboard/inventory-by-warehouse', [DashboardController::class, 'inventoryByWarehouse']);
    Route::get('/dashboard/top-products', [DashboardController::class, 'topProducts']);

    // Categories
    Route::apiResource('categories', CategoryController::class);
    Route::get('/categories-all', [CategoryController::class, 'all']);
    Route::get('/categories-archived', [CategoryController::class, 'archived']);
    Route::post('/categories/{category}/archive', [CategoryController::class, 'archive']);
    Route::post('/categories/{category}/unarchive', [CategoryController::class, 'unarchive']);

    // Suppliers
    Route::apiResource('suppliers', SupplierController::class);
    Route::get('/suppliers-all', [SupplierController::class, 'all']);
    Route::get('/suppliers-archived', [SupplierController::class, 'archived']);
    Route::post('/suppliers/{supplier}/archive', [SupplierController::class, 'archive']);
    Route::post('/suppliers/{supplier}/unarchive', [SupplierController::class, 'unarchive']);

    // Warehouses
    Route::apiResource('warehouses', WarehouseController::class);
    Route::get('/warehouses-all', [WarehouseController::class, 'all']);
    Route::get('/warehouses-archived', [WarehouseController::class, 'archived']);
    Route::post('/warehouses/{warehouse}/archive', [WarehouseController::class, 'archive']);
    Route::post('/warehouses/{warehouse}/unarchive', [WarehouseController::class, 'unarchive']);

    // Products
    Route::apiResource('products', ProductController::class);
    Route::get('/products-low-stock', [ProductController::class, 'lowStock']);
    Route::get('/products-archived', [ProductController::class, 'archived']);
    Route::post('/products/{product}/archive', [ProductController::class, 'archive']);
    Route::post('/products/{product}/unarchive', [ProductController::class, 'unarchive']);

    // Inventory
    Route::apiResource('inventory', InventoryController::class)->only(['index', 'show']);
    Route::post('/inventory/{inventory}/adjust', [InventoryController::class, 'adjust']);
    Route::post('/inventory/transfer', [InventoryController::class, 'transfer']);

    // Purchases
    Route::apiResource('purchases', PurchaseController::class);

    // Sales
    Route::apiResource('sales', SaleController::class);

    // Transactions
    Route::apiResource('transactions', TransactionController::class)->only(['index', 'show']);
    Route::get('/transaction-types', [TransactionController::class, 'types']);
    Route::get('/transactions-export', [TransactionController::class, 'export']);
});
