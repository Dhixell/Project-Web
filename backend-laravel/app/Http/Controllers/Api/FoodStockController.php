<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FoodStock;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class FoodStockController extends Controller
{
    public function index(): JsonResponse
    {
        $items = FoodStock::query()
            ->orderByDesc('updated_at')
            ->orderByDesc('id')
            ->get()
            ->map(fn (FoodStock $item) => $item->toApiArray());

        return response()->json([
            'success' => true,
            'data' => $items,
        ]);
    }

    public function show(int $id): JsonResponse
    {
        $item = FoodStock::find($id);
        if (!$item) {
            return response()->json([
                'success' => false,
                'message' => 'Data bahan tidak ditemukan.',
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
            'name' => ['required', 'string', 'max:100'],
            'category' => ['required', 'string', 'max:100'],
            'qty' => ['required', 'integer', 'min:1'],
            'unit' => ['required', 'string', 'max:50'],
            'emoji' => ['nullable', 'string', 'max:16'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => implode(' ', $validator->errors()->all()),
                'errors' => $validator->errors()->all(),
            ], 422);
        }

        $validated = $validator->validated();
        $item = FoodStock::create([
            'name' => trim($validated['name']),
            'category' => trim($validated['category']),
            'qty' => (int) $validated['qty'],
            'unit' => trim($validated['unit']),
            'emoji' => trim((string) ($validated['emoji'] ?? '🥬')) ?: '🥬',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Bahan berhasil ditambahkan.',
            'data' => $item->toApiArray(),
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $item = FoodStock::find($id);
        if (!$item) {
            return response()->json([
                'success' => false,
                'message' => 'Data bahan tidak ditemukan.',
            ], 404);
        }

        if ($request->filled('increment')) {
            $step = (int) $request->input('increment');
            $item->qty = max(0, $item->qty + $step);
            $item->save();

            return response()->json([
                'success' => true,
                'message' => 'Stok bahan berhasil diperbarui.',
                'data' => $item->fresh()->toApiArray(),
            ]);
        }

        $validator = Validator::make($request->all(), [
            'name' => ['sometimes', 'required', 'string', 'max:100'],
            'category' => ['sometimes', 'required', 'string', 'max:100'],
            'qty' => ['sometimes', 'required', 'integer', 'min:0'],
            'unit' => ['sometimes', 'required', 'string', 'max:50'],
            'emoji' => ['nullable', 'string', 'max:16'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => implode(' ', $validator->errors()->all()),
                'errors' => $validator->errors()->all(),
            ], 422);
        }

        $item->fill($validator->validated());
        $item->save();

        return response()->json([
            'success' => true,
            'message' => 'Stok bahan berhasil diperbarui.',
            'data' => $item->fresh()->toApiArray(),
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $item = FoodStock::find($id);
        if (!$item) {
            return response()->json([
                'success' => false,
                'message' => 'Data bahan tidak ditemukan.',
            ], 404);
        }

        $item->delete();

        return response()->json([
            'success' => true,
            'message' => 'Bahan berhasil dihapus.',
        ]);
    }
}
