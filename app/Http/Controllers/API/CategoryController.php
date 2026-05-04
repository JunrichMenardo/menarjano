<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class CategoryController extends Controller
{
    public function index(Request $request)
    {
        $query = Category::query()->notArchived();

        if ($request->has('search')) {
            $query->where('category_name', 'like', '%' . $request->search . '%');
        }

        $categories = $query->withCount('products')
            ->orderBy('category_name')
            ->paginate($request->per_page ?? 15);

        return response()->json($categories);
    }

    public function archived(Request $request)
    {
        $categories = Category::archived()->get();
        return response()->json(['data' => $categories]);
    }

    public function archive(Category $category)
    {
        $category->archive();
        return response()->json(['message' => 'Category archived successfully']);
    }

    public function unarchive(Category $category)
    {
        $category->unarchive();
        return response()->json(['message' => 'Category unarchived successfully']);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'category_name' => 'required|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $category = Category::create($request->all());
        return response()->json($category, 201);
    }

    public function show(Category $category)
    {
        return response()->json($category->load('products'));
    }

    public function update(Request $request, Category $category)
    {
        $validator = Validator::make($request->all(), [
            'category_name' => 'required|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $category->update($request->all());
        return response()->json($category);
    }

    public function destroy(Category $category)
    {
        $category->delete();
        return response()->json(['message' => 'Category deleted successfully']);
    }

    public function all()
    {
        return response()->json(Category::notArchived()->orderBy('category_name')->get());
    }
}
