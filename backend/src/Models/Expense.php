<?php

declare(strict_types=1);

namespace App\Models;

/**
 * Model untuk manajemen pengeluaran patungan di tabel expenses.
 */
class Expense extends BaseModel
{
    protected string $table = 'expenses';

    public function findAll(): array
    {
        $stmt = $this->db->query(
            "SELECT * FROM {$this->table} ORDER BY expense_date DESC, id DESC"
        );
        $rows = $stmt->fetchAll();

        return array_map(fn(array $row): array => $this->mapRow($row), $rows);
    }

    public function create(array $data): array
    {
        $stmt = $this->db->prepare(
            "INSERT INTO {$this->table} (name, expense_date, person, amount)
             VALUES (:name, :expense_date, :person, :amount)"
        );
        $stmt->execute([
            'name' => $data['name'],
            'expense_date' => $data['date'],
            'person' => $data['person'],
            'amount' => (int) $data['amount'],
        ]);

        return $this->findById((int) $this->db->lastInsertId()) ?? [];
    }

    public function update(int $id, array $data): ?array
    {
        $existing = $this->findById($id);
        if ($existing === null) {
            return null;
        }

        $stmt = $this->db->prepare(
            "UPDATE {$this->table}
             SET name = :name, expense_date = :expense_date, person = :person, amount = :amount
             WHERE id = :id"
        );
        $stmt->execute([
            'id' => $id,
            'name' => $data['name'] ?? $existing['name'],
            'expense_date' => $data['date'] ?? $existing['date'],
            'person' => $data['person'] ?? $existing['person'],
            'amount' => isset($data['amount']) ? (int) $data['amount'] : $existing['amount'],
        ]);

        return $this->findById($id);
    }

    /**
     * Menghitung ringkasan patungan berdasarkan jumlah penghuni aktif di tabel users.
     *
     * @return array{total: int, memberCount: int, perPerson: int}
     */
    public function getSplitSummary(): array
    {
        $totalStmt = $this->db->query("SELECT COALESCE(SUM(amount), 0) AS total FROM {$this->table}");
        $total = (int) ($totalStmt->fetch()['total'] ?? 0);

        $userStmt = $this->db->query("SELECT COUNT(*) AS cnt FROM users WHERE is_active = 1");
        $memberCount = max(1, (int) ($userStmt->fetch()['cnt'] ?? 4));

        return [
            'total' => $total,
            'memberCount' => $memberCount,
            'perPerson' => (int) round($total / $memberCount),
        ];
    }

    protected function mapRow(array $row): array
    {
        return [
            'id' => (int) $row['id'],
            'name' => (string) $row['name'],
            'date' => (string) $row['expense_date'],
            'person' => (string) $row['person'],
            'amount' => (int) $row['amount'],
        ];
    }
}
