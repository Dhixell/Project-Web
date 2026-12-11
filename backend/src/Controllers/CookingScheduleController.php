<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Models\CookingSchedule;

/**
 * Controller REST API untuk endpoint /api/schedules.
 */
class CookingScheduleController extends BaseController
{
    private CookingSchedule $model;

    public function __construct(CookingSchedule $model)
    {
        $this->model = $model;
    }

    public function index(): void
    {
        $items = $this->model->findAll();
        $this->jsonResponse([
            'success' => true,
            'data' => $items,
        ]);
    }

    public function store(): void
    {
        $input = $this->getJsonInput();
        $errors = $this->validateRequired($input, [
            'date' => 'Tanggal',
            'meal' => 'Menu masakan',
            'person' => 'Penanggung jawab',
            'time' => 'Waktu',
        ]);

        if ($errors !== []) {
            $this->jsonResponse([
                'success' => false,
                'message' => implode(' ', $errors),
                'errors' => $errors,
            ], 422);
            return;
        }

        $created = $this->model->create([
            'date' => trim((string) $input['date']),
            'meal' => trim((string) $input['meal']),
            'person' => trim((string) $input['person']),
            'time' => trim((string) $input['time']),
        ]);

        $this->jsonResponse([
            'success' => true,
            'message' => 'Jadwal memasak berhasil ditambahkan.',
            'data' => $created,
        ], 201);
    }

    public function update(int $id): void
    {
        $input = $this->getJsonInput();
        $updated = $this->model->update($id, $input);

        if ($updated === null) {
            $this->jsonResponse([
                'success' => false,
                'message' => 'Jadwal memasak tidak ditemukan.',
            ], 404);
            return;
        }

        $this->jsonResponse([
            'success' => true,
            'message' => 'Jadwal memasak berhasil diperbarui.',
            'data' => $updated,
        ]);
    }

    public function destroy(int $id): void
    {
        $deleted = $this->model->delete($id);
        if (!$deleted) {
            $this->jsonResponse([
                'success' => false,
                'message' => 'Jadwal memasak tidak ditemukan.',
            ], 404);
            return;
        }

        $this->jsonResponse([
            'success' => true,
            'message' => 'Jadwal memasak berhasil dihapus.',
        ]);
    }
}
