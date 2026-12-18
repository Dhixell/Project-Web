<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\KitchenTask;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class KitchenTaskController extends Controller
{
    public function index(): JsonResponse
    {
        $items = KitchenTask::query()
            ->orderBy('id')
            ->get()
            ->map(fn (KitchenTask $item) => $item->toApiArray());

        return response()->json([
            'success' => true,
            'data' => $items,
        ]);
    }

    public function show(int $id): JsonResponse
    {
        $item = KitchenTask::find($id);
        if (!$item) {
            return response()->json([
                'success' => false,
                'message' => 'Tugas dapur tidak ditemukan.',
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
            'title' => ['required', 'string', 'max:150'],
            'person' => ['required', 'string', 'max:100'],
            'due' => ['required', 'string', 'max:50'],
            'done' => ['sometimes', 'boolean'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => implode(' ', $validator->errors()->all()),
                'errors' => $validator->errors()->all(),
            ], 422);
        }

        $validated = $validator->validated();
        $item = KitchenTask::create([
            'title' => trim($validated['title']),
            'person' => trim($validated['person']),
            'due' => trim($validated['due']),
            'done' => (bool) ($validated['done'] ?? false),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Tugas dapur berhasil ditambahkan.',
            'data' => $item->toApiArray(),
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $item = KitchenTask::find($id);
        if (!$item) {
            return response()->json([
                'success' => false,
                'message' => 'Tugas dapur tidak ditemukan.',
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'title' => ['sometimes', 'required', 'string', 'max:150'],
            'person' => ['sometimes', 'required', 'string', 'max:100'],
            'due' => ['sometimes', 'required', 'string', 'max:50'],
            'done' => ['sometimes', 'boolean'],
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
            'message' => 'Status tugas berhasil diperbarui.',
            'data' => $item->fresh()->toApiArray(),
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $item = KitchenTask::find($id);
        if (!$item) {
            return response()->json([
                'success' => false,
                'message' => 'Tugas dapur tidak ditemukan.',
            ], 404);
        }

        $item->delete();

        return response()->json([
            'success' => true,
            'message' => 'Tugas dapur berhasil dihapus.',
        ]);
    }
}
