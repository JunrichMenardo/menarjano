<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Supplier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class SupplierController extends Controller
{
    public function index(Request $request)
    {
        $query = Supplier::query()->notArchived();

        if ($request->has('search')) {
            $query->where('supplier_name', 'like', '%' . $request->search . '%');
        }

        $suppliers = $query->withCount('products')
            ->orderBy('supplier_name')
            ->paginate($request->per_page ?? 15);

        return response()->json($suppliers);
    }

    public function archived(Request $request)
    {
        $suppliers = Supplier::archived()->get();
        return response()->json(['data' => $suppliers]);
    }

    public function archive(Supplier $supplier)
    {
        $supplier->archive();
        return response()->json(['message' => 'Supplier archived successfully']);
    }

    public function unarchive(Supplier $supplier)
    {
        $supplier->unarchive();
        return response()->json(['message' => 'Supplier unarchived successfully']);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'supplier_name' => 'required|string|max:255',
            'contact_info' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $supplier = Supplier::create($request->all());
        return response()->json($supplier, 201);
    }

    public function show(Supplier $supplier)
    {
        return response()->json($supplier->load('products'));
    }

    public function update(Request $request, Supplier $supplier)
    {
        $validator = Validator::make($request->all(), [
            'supplier_name' => 'required|string|max:255',
            'contact_info' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $supplier->update($request->all());
        return response()->json($supplier);
    }

    public function destroy(Supplier $supplier)
    {
        $supplier->delete();
        return response()->json(['message' => 'Supplier deleted successfully']);
    }

    public function all()
    {
        return response()->json(Supplier::notArchived()->orderBy('supplier_name')->get());
    }
}
