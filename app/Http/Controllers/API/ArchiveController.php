<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\Warehouse;
use Illuminate\Http\Request;

class ArchiveController extends Controller
{
    private $models = [
        'categories' => Category::class,
        'products' => Product::class,
        'suppliers' => Supplier::class,
        'warehouses' => Warehouse::class,
    ];

    public function index(Request $request, $type)
    {
        if (!isset($this->models[$type])) {
            return response()->json(['message' => 'Invalid archive type'], 404);
        }

        $model = $this->models[$type];
        $items = $model::onlyTrashed()->get();

        return response()->json(['data' => $items, 'type' => $type]);
    }

    public function restore(Request $request, $type, $id)
    {
        if (!isset($this->models[$type])) {
            return response()->json(['message' => 'Invalid archive type'], 404);
        }

        $model = $this->models[$type];
        $item = $model::onlyTrashed()->findOrFail($id);
        $item->restore();

        return response()->json(['message' => 'Item restored successfully']);
    }

    public function forceDelete(Request $request, $type, $id)
    {
        if (!isset($this->models[$type])) {
            return response()->json(['message' => 'Invalid archive type'], 404);
        }

        $model = $this->models[$type];
        $item = $model::onlyTrashed()->findOrFail($id);
        $item->forceDelete();

        return response()->json(['message' => 'Item permanently deleted']);
    }
}
