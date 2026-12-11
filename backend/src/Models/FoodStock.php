<?php

declare(strict_types=1);

namespace App\Models;

use DateTimeImmutable;

/**
 * Model untuk manajemen inventaris stok makanan di tabel food_stocks.
 */
class FoodStock extends BaseModel
{
    protected string $table = 'food_stocks';

    public function findAll(): array
    {
        $stmt = $this->db->query("SELECT * FROM {$this->table} ORDER BY updated_at DESC, id DESC");
        $rows = $stmt->fetchAll();

        return array_map(fn(array $row): array => $this->mapRow($row), $rows);
    }

    public function create(array $data): array
    {
        $stmt = $this->db->prepare(
            "INSERT INTO {$this->table} (name, category, qty, unit, emoji)
             VALUES (:name, :category, :qty, :unit, :emoji)"
        );
        $stmt->execute([
            'name' => $data['name'],
            'category' => $data['category'],
            'qty' => (int) $data['qty'],
            'unit' => $data['unit'],
            'emoji' => $data['emoji'] ?? '🥬',
        ]);

        return $this->findById((int) $this->db->lastInsertId()) ?? [];
    }

    public function update(int $id, array $data): ?array
    {
        $existing = $this->findById($id);
        if ($existing === null) {
            return null;
        }

        if (!empty($data['increment'])) {
            $step = (int) $data['increment'];
            $newQty = max(0, $existing['qty'] + $step);
            $stmt = $this->db->prepare(
                "UPDATE {$this->table} SET qty = :qty, updated_at = NOW() WHERE id = :id"
            );
            $stmt->execute(['qty' => $newQty, 'id' => $id]);

            return $this->findById($id);
        }

        $stmt = $this->db->prepare(
            "UPDATE {$this->table}
             SET name = :name, category = :category, qty = :qty, unit = :unit, emoji = :emoji, updated_at = NOW()
             WHERE id = :id"
        );
        $stmt->execute([
            'id' => $id,
            'name' => $data['name'] ?? $existing['name'],
            'category' => $data['category'] ?? $existing['category'],
            'qty' => isset($data['qty']) ? (int) $data['qty'] : $existing['qty'],
            'unit' => $data['unit'] ?? $existing['unit'],
            'emoji' => $data['emoji'] ?? $existing['emoji'],
        ]);

        return $this->findById($id);
    }

    protected function mapRow(array $row): array
    {
        return [
            'id' => (int) $row['id'],
            'name' => (string) $row['name'],
            'category' => (string) $row['category'],
            'qty' => (int) $row['qty'],
            'unit' => (string) $row['unit'],
            'emoji' => (string) ($row['emoji'] ?: '🥬'),
            'updated' => $this->formatUpdatedLabel((string) $row['updated_at']),
            'updated_at' => (string) $row['updated_at'],
        ];
    }

    private function formatUpdatedLabel(string $timestamp): string
    {
        try {
            $updated = new DateTimeImmutable($timestamp);
            $now = new DateTimeImmutable('now');
            $diffSeconds = $now->getTimestamp() - $updated->getTimestamp();

            if ($diffSeconds < 300) {
                return 'Baru saja';
            }

            $todayStart = $now->setTime(0, 0, 0);
            $updatedStart = $updated->setTime(0, 0, 0);
            $days = (int) $updatedStart->diff($todayStart)->format('%r%a');

            return match (true) {
                $days <= 0 => 'Hari ini',
                $days === 1 => 'Kemarin',
                default => "{$days} hari lalu",
            };
        } catch (\Throwable) {
            return 'Hari ini';
        }
    }
}
