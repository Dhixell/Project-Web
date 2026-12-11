<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Models\FoodStock;

/**
 * Controller REST API untuk endpoint /api/food-stock.
 */
class FoodStockController extends BaseController
{
    private FoodStock $model;

    public function __construct(FoodStock $model)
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
            'name' => 'Nama bahan',
            'category' => 'Kategori',
            'qty' => 'Jumlah',
            'unit' => 'Satuan',
        ]);

        if (isset($input['qty']) && (!is_numeric($input['qty']) || (int) $input['qty'] < 1)) {
            $errors[] = 'Jumlah bahan minimal 1.';
        }

        if ($errors !== []) {
            $this->jsonResponse([
                'success' => false,
                'message' => implode(' ', $errors),
                'errors' => $errors,
            ], 422);
            return;
        }

        $created = $this->model->create([
            'name' => trim((string) $input['name']),
            'category' => trim((string) $input['category']),
            'qty' => (int) $input['qty'],
            'unit' => trim((string) $input['unit']),
            'emoji' => trim((string) ($input['emoji'] ?? '🥬')) ?: '🥬',
        ]);

        $this->jsonResponse([
            'success' => true,
            'message' => 'Bahan berhasil ditambahkan.',
            'data' => $created,
        ], 201);
    }

    public function update(int $id): void
    {
        $input = $this->getJsonInput();

        if (isset($input['qty']) && (!is_numeric($input['qty']) || (int) $input['qty'] < 0)) {
            $this->jsonResponse([
                'success' => false,
                'message' => 'Jumlah stok tidak boleh negatif.',
            ], 422);
            return;
        }

        $updated = $this->model->update($id, $input);
        if ($updated === null) {
            $this->jsonResponse([
                'success' => false,
                'message' => 'Data bahan tidak ditemukan.',
            ], 404);
            return;
        }

        $this->jsonResponse([
            'success' => true,
            'message' => 'Stok bahan berhasil diperbarui.',
            'data' => $updated,
        ]);
    }

    public function destroy(int $id): void
    {
        $deleted = $this->model->delete($id);
        if (!$deleted) {
            $this->jsonResponse([
                'success' => false,
                'message' => 'Data bahan tidak ditemukan.',
            ], 404);
            return;
        }

        $this->jsonResponse([
            'success' => true,
            'message' => 'Bahan berhasil dihapus.',
        ]);
    }
}
