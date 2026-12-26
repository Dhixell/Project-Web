<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Expense;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class ExpenseController extends Controller
{
    public function index(): JsonResponse
    {
        $items = Expense::query()
            ->orderByDesc('expense_date')
            ->orderByDesc('id')
            ->get()
            ->map(fn (Expense $item) => $item->toApiArray());

        return response()->json([
            'success' => true,
            'data' => $items,
            'meta' => Expense::getSplitSummary(),
        ]);
    }

    public function show(int $id): JsonResponse
    {
        $item = Expense::find($id);
        if (!$item) {
            return response()->json([
                'success' => false,
                'message' => 'Data pengeluaran tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $item->toApiArray(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name' => ['required', 'string', 'max:150'],
            'date' => ['required', 'date'],
            'person' => ['required', 'string', 'max:100'],
            'amount' => ['required', 'integer', 'min:1'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => implode(' ', $validator->errors()->all()),
                'errors' => $validator->errors()->all(),
            ], 422);
        }

        $validated = $validator->validated();
        $item = Expense::create([
            'name' => trim($validated['name']),
            'expense_date' => $validated['date'],
            'person' => trim($validated['person']),
            'amount' => (int) $validated['amount'],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Pengeluaran berhasil dicatat.',
            'data' => $item->toApiArray(),
            'meta' => Expense::getSplitSummary(),
        ], 201);
    }

    public function destroy(int $id): JsonResponse
    {
        $item = Expense::find($id);
        if (!$item) {
            return response()->json([
                'success' => false,
                'message' => 'Data pengeluaran tidak ditemukan.',
            ], 404);
        }

        if ($item->proof_file) {
            Storage::disk('local')->delete($item->proof_file);
        }

        $item->delete();

        return response()->json([
            'success' => true,
            'message' => 'Transaksi berhasil dihapus.',
            'meta' => Expense::getSplitSummary(),
        ]);
    }
}
