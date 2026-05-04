<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use Illuminate\Http\Request;

class TransactionController extends Controller
{
    public function index(Request $request)
    {
        $query = Transaction::query()->with(['product', 'warehouse', 'user']);

        if ($request->has('search')) {
            $search = $request->search;
            $query->whereHas('product', function ($q) use ($search) {
                $q->where('product_name', 'like', '%' . $search . '%')
                    ->orWhere('sku', 'like', '%' . $search . '%');
            });
        }

        if ($request->has('transaction_type')) {
            $query->where('transaction_type', $request->transaction_type);
        }

        if ($request->has('product_id')) {
            $query->where('product_id', $request->product_id);
        }

        if ($request->has('warehouse_id')) {
            $query->where('warehouse_id', $request->warehouse_id);
        }

        if ($request->has('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }

        if ($request->has('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        $transactions = $query->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 15);

        return response()->json($transactions);
    }

    public function show(Transaction $transaction)
    {
        return response()->json($transaction->load(['product', 'warehouse', 'user']));
    }

    public function types()
    {
        return response()->json(['purchase', 'sale', 'adjustment', 'transfer']);
    }

    public function export(Request $request)
    {
        $query = Transaction::query()->with(['product', 'warehouse', 'user']);

        if ($request->has('transaction_type')) {
            $query->where('transaction_type', $request->transaction_type);
        }

        if ($request->has('product_id')) {
            $query->where('product_id', $request->product_id);
        }

        if ($request->has('warehouse_id')) {
            $query->where('warehouse_id', $request->warehouse_id);
        }

        if ($request->has('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }

        if ($request->has('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        $transactions = $query->orderBy('created_at', 'desc')->get();

        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="transactions.csv"',
        ];

        $output = fopen('php://temp', 'r+');

        // CSV Header
        fputcsv($output, ['ID', 'Date', 'Type', 'Product', 'SKU', 'Warehouse', 'User', 'Quantity', 'Stock Before', 'Stock After', 'Notes']);

        foreach ($transactions as $transaction) {
            fputcsv($output, [
                $transaction->id,
                $transaction->created_at->format('Y-m-d H:i:s'),
                $transaction->transaction_type,
                $transaction->product->product_name,
                $transaction->product->sku,
                $transaction->warehouse->warehouse_name,
                $transaction->user->name,
                $transaction->quantity,
                $transaction->stock_before,
                $transaction->stock_after,
                $transaction->notes,
            ]);
        }

        rewind($output);
        $content = stream_get_contents($output);
        fclose($output);

        return response($content, 200, $headers);
    }
}
