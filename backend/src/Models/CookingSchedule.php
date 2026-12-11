<?php

declare(strict_types=1);

namespace App\Models;

/**
 * Model untuk manajemen jadwal memasak di tabel cooking_schedules.
 */
class CookingSchedule extends BaseModel
{
    protected string $table = 'cooking_schedules';

    public function findAll(): array
    {
        $stmt = $this->db->query(
            "SELECT * FROM {$this->table} ORDER BY schedule_date ASC, cook_time ASC, id ASC"
        );
        $rows = $stmt->fetchAll();

        return array_map(fn(array $row): array => $this->mapRow($row), $rows);
    }

    public function create(array $data): array
    {
        $stmt = $this->db->prepare(
            "INSERT INTO {$this->table} (schedule_date, meal, person, cook_time)
             VALUES (:schedule_date, :meal, :person, :cook_time)"
        );
        $stmt->execute([
            'schedule_date' => $data['date'],
            'meal' => $data['meal'],
            'person' => $data['person'],
            'cook_time' => $data['time'],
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
             SET schedule_date = :schedule_date, meal = :meal, person = :person, cook_time = :cook_time
             WHERE id = :id"
        );
        $stmt->execute([
            'id' => $id,
            'schedule_date' => $data['date'] ?? $existing['date'],
            'meal' => $data['meal'] ?? $existing['meal'],
            'person' => $data['person'] ?? $existing['person'],
            'cook_time' => $data['time'] ?? $existing['time'],
        ]);

        return $this->findById($id);
    }

    protected function mapRow(array $row): array
    {
        return [
            'id' => (int) $row['id'],
            'date' => (string) $row['schedule_date'],
            'meal' => (string) $row['meal'],
            'person' => (string) $row['person'],
            'time' => (string) $row['cook_time'],
        ];
    }
}
