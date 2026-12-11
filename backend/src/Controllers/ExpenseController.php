<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Models\Expense;

/**
 * Controller REST API untuk endpoint /api/expenses.
 */
class ExpenseController extends BaseController
{
    private Expense $model;

    public function __construct(Expense $model)
    {
        $this->model = $model;
    }

    public function index(): void
    {
        $items = $this->model->findAll();
        $summary = $this->model->getSplitSummary();

        $this->jsonResponse([
            'success' => true,
            'data' => $items,
            'meta' => $summary,
        ]);
    }

    public function store(): void
    {
        $input = $this->getJsonInput();
        $errors = $this->validateRequired($input, [
            'name' => 'Nama pengeluaran',
            'date' => 'Tanggal',
            'person' => 'Dibayar oleh',
            'amount' => 'Jumlah pengeluaran',
        ]);

        if (isset($input['amount']) && (!is_numeric($input['amount']) || (int) $input['amount'] < 1)) {
            $errors[] = 'Jumlah pengeluaran harus lebih dari Rp 0.';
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
            'date' => trim((string) $input['date']),
            'person' => trim((string) $input['person']),
            'amount' => (int) $input['amount'],
        ]);

        $this->jsonResponse([
            'success' => true,
            'message' => 'Pengeluaran berhasil dicatat.',
            'data' => $created,
            'meta' => $this->model->getSplitSummary(),
        ], 201);
    }

    public function destroy(int $id): void
    {
        $deleted = $this->model->delete($id);
        if (!$deleted) {
            $this->jsonResponse([
                'success' => false,
                'message' => 'Data pengeluaran tidak ditemukan.',
            ], 404);
            return;
        }

        $this->jsonResponse([
            'success' => true,
            'message' => 'Transaksi berhasil dihapus.',
            'meta' => $this->model->getSplitSummary(),
        ]);
    }
}
