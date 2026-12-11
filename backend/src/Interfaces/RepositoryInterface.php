<?php

declare(strict_types=1);

namespace App\Interfaces;

/**
 * Kontrak repository standar untuk operasi CRUD entitas DapurKita.
 */
interface RepositoryInterface
{
    /**
     * Mengambil seluruh data dari tabel.
     *
     * @return array<int, array<string, mixed>>
     */
    public function findAll(): array;

    /**
     * Mengambil satu data berdasarkan ID.
     *
     * @return array<string, mixed>|null
     */
    public function findById(int $id): ?array;

    /**
     * Menyimpan data baru ke database.
     *
     * @param array<string, mixed> $data
     * @return array<string, mixed>
     */
    public function create(array $data): array;

    /**
     * Memperbarui data berdasarkan ID.
     *
     * @param array<string, mixed> $data
     * @return array<string, mixed>|null
     */
    public function update(int $id, array $data): ?array;

    /**
     * Menghapus data berdasarkan ID.
     */
    public function delete(int $id): bool;
}
