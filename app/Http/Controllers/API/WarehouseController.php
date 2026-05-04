<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Warehouse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class WarehouseController extends Controller
{
    public function index(Request $request)
    {
        $query = Warehouse::query()->notArchived();

        if ($request->has('search')) {
            $query->where('warehouse_name', 'like', '%' . $request->search . '%');
        }

        $warehouses = $query->orderBy('warehouse_name')
            ->paginate($request->per_page ?? 15);

        return response()->json($warehouses);
    }

    public function archived(Request $request)
    {
        $warehouses = Warehouse::archived()->get();
        return response()->json(['data' => $warehouses]);
    }

    public function archive(Warehouse $warehouse)
    {
        $warehouse->archive();
        return response()->json(['message' => 'Warehouse archived successfully']);
    }

    public function unarchive(Warehouse $warehouse)
    {
        $warehouse->unarchive();
        return response()->json(['message' => 'Warehouse unarchived successfully']);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'warehouse_name' => 'required|string|max:255',
            'location' => 'nullable|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $warehouse = Warehouse::create($request->all());
        return response()->json($warehouse, 201);
    }

    public function show(Warehouse $warehouse)
    {
        return response()->json($warehouse->load('inventory.product'));
    }

    public function update(Request $request, Warehouse $warehouse)
    {
        $validator = Validator::make($request->all(), [
            'warehouse_name' => 'required|string|max:255',
            'location' => 'nullable|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $warehouse->update($request->all());
        return response()->json($warehouse);
    }

    public function destroy(Warehouse $warehouse)
    {
        $warehouse->delete();
        return response()->json(['message' => 'Warehouse deleted successfully']);
    }

    public function all()
    {
        return response()->json(Warehouse::notArchived()->orderBy('warehouse_name')->get());
    }
}
