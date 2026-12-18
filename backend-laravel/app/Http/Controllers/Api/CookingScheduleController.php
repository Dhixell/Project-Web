<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CookingSchedule;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class CookingScheduleController extends Controller
{
    public function index(): JsonResponse
    {
        $items = CookingSchedule::query()
            ->orderBy('schedule_date')
            ->orderBy('cook_time')
            ->orderBy('id')
            ->get()
            ->map(fn (CookingSchedule $item) => $item->toApiArray());

        return response()->json([
            'success' => true,
            'data' => $items,
        ]);
    }

    public function show(int $id): JsonResponse
    {
        $item = CookingSchedule::find($id);
        if (!$item) {
            return response()->json([
                'success' => false,
                'message' => 'Jadwal memasak tidak ditemukan.',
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
            'date' => ['required', 'date'],
            'meal' => ['required', 'string', 'max:150'],
            'person' => ['required', 'string', 'max:100'],
            'time' => ['required', 'string', 'max:20'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => implode(' ', $validator->errors()->all()),
                'errors' => $validator->errors()->all(),
            ], 422);
        }

        $validated = $validator->validated();
        $item = CookingSchedule::create([
            'schedule_date' => $validated['date'],
            'meal' => trim($validated['meal']),
            'person' => trim($validated['person']),
            'cook_time' => trim($validated['time']),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Jadwal memasak berhasil ditambahkan.',
            'data' => $item->toApiArray(),
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $item = CookingSchedule::find($id);
        if (!$item) {
            return response()->json([
                'success' => false,
                'message' => 'Jadwal memasak tidak ditemukan.',
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'date' => ['sometimes', 'required', 'date'],
            'meal' => ['sometimes', 'required', 'string', 'max:150'],
            'person' => ['sometimes', 'required', 'string', 'max:100'],
            'time' => ['sometimes', 'required', 'string', 'max:20'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => implode(' ', $validator->errors()->all()),
                'errors' => $validator->errors()->all(),
            ], 422);
        }

        $validated = $validator->validated();
        if (isset($validated['date'])) {
            $item->schedule_date = $validated['date'];
        }
        if (isset($validated['meal'])) {
            $item->meal = trim($validated['meal']);
        }
        if (isset($validated['person'])) {
            $item->person = trim($validated['person']);
        }
        if (isset($validated['time'])) {
            $item->cook_time = trim($validated['time']);
        }
        $item->save();

        return response()->json([
            'success' => true,
            'message' => 'Jadwal memasak berhasil diperbarui.',
            'data' => $item->fresh()->toApiArray(),
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $item = CookingSchedule::find($id);
        if (!$item) {
            return response()->json([
                'success' => false,
                'message' => 'Jadwal memasak tidak ditemukan.',
            ], 404);
        }

        $item->delete();

        return response()->json([
            'success' => true,
            'message' => 'Jadwal memasak berhasil dihapus.',
        ]);
    }
}
