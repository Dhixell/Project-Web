<?php

declare(strict_types=1);

namespace App\Models;

use App\Interfaces\RepositoryInterface;
use PDO;

/**
 * Kelas dasar (parent class) untuk seluruh Model yang berinteraksi dengan PDO.
 */
abstract class BaseModel implements RepositoryInterface
{
    protected PDO $db;
    protected string $table;

    public function __construct(PDO $db)
    {
        $this->db = $db;
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare("SELECT * FROM {$this->table} WHERE id = :id LIMIT 1");
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch();

        return $row !== false ? $this->mapRow($row) : null;
    }

    public function delete(int $id): bool
    {
        $stmt = $this->db->prepare("DELETE FROM {$this->table} WHERE id = :id");
        $stmt->execute(['id' => $id]);

        return $stmt->rowCount() > 0;
    }

    /**
     * Memetakan baris database ke format JSON yang konsisten untuk frontend.
     *
     * @param array<string, mixed> $row
     * @return array<string, mixed>
     */
    abstract protected function mapRow(array $row): array;
}
