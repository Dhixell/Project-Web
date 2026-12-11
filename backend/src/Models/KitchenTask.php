<?php

declare(strict_types=1);

namespace App\Models;

/**
 * Model untuk manajemen tugas dapur di tabel kitchen_tasks.
 */
class KitchenTask extends BaseModel
{
    protected string $table = 'kitchen_tasks';

    public function findAll(): array
    {
        $stmt = $this->db->query("SELECT * FROM {$this->table} ORDER BY id ASC");
        $rows = $stmt->fetchAll();

        return array_map(fn(array $row): array => $this->mapRow($row), $rows);
    }

    public function create(array $data): array
    {
        $stmt = $this->db->prepare(
            "INSERT INTO {$this->table} (title, person, due, done)
             VALUES (:title, :person, :due, :done)"
        );
        $stmt->execute([
            'title' => $data['title'],
            'person' => $data['person'],
            'due' => $data['due'],
            'done' => !empty($data['done']) ? 1 : 0,
        ]);

        return $this->findById((int) $this->db->lastInsertId()) ?? [];
    }

    public function update(int $id, array $data): ?array
    {
        $existing = $this->findById($id);
        if ($existing === null) {
            return null;
        }

        $done = array_key_exists('done', $data) ? (bool) $data['done'] : $existing['done'];

        $stmt = $this->db->prepare(
            "UPDATE {$this->table}
             SET title = :title, person = :person, due = :due, done = :done
             WHERE id = :id"
        );
        $stmt->execute([
            'id' => $id,
            'title' => $data['title'] ?? $existing['title'],
            'person' => $data['person'] ?? $existing['person'],
            'due' => $data['due'] ?? $existing['due'],
            'done' => $done ? 1 : 0,
        ]);

        return $this->findById($id);
    }

    protected function mapRow(array $row): array
    {
        return [
            'id' => (int) $row['id'],
            'title' => (string) $row['title'],
            'person' => (string) $row['person'],
            'due' => (string) $row['due'],
            'done' => (bool) $row['done'],
        ];
    }
}
