<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Models\KitchenTask;

/**
 * Controller REST API untuk endpoint /api/tasks.
 */
class KitchenTaskController extends BaseController
{
    private KitchenTask $model;

    public function __construct(KitchenTask $model)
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
            'title' => 'Nama tugas',
            'person' => 'Penanggung jawab',
            'due' => 'Tenggat',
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
            'title' => trim((string) $input['title']),
            'person' => trim((string) $input['person']),
            'due' => trim((string) $input['due']),
            'done' => !empty($input['done']),
        ]);

        $this->jsonResponse([
            'success' => true,
            'message' => 'Tugas dapur berhasil ditambahkan.',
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
                'message' => 'Tugas dapur tidak ditemukan.',
            ], 404);
            return;
        }

        $this->jsonResponse([
            'success' => true,
            'message' => 'Status tugas berhasil diperbarui.',
            'data' => $updated,
        ]);
    }

    public function destroy(int $id): void
    {
        $deleted = $this->model->delete($id);
        if (!$deleted) {
            $this->jsonResponse([
                'success' => false,
                'message' => 'Tugas dapur tidak ditemukan.',
            ], 404);
            return;
        }

        $this->jsonResponse([
            'success' => true,
            'message' => 'Tugas dapur berhasil dihapus.',
        ]);
    }
}
