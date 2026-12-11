<?php

declare(strict_types=1);

namespace App\Controllers;

/**
 * Kelas dasar untuk seluruh Controller REST API (response JSON & validasi input).
 */
abstract class BaseController
{
    protected function jsonResponse(mixed $payload, int $statusCode = 200): void
    {
        http_response_code($statusCode);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }

    /**
     * Mengambil dan mem-parsing body request JSON.
     *
     * @return array<string, mixed>
     */
    protected function getJsonInput(): array
    {
        $raw = file_get_contents('php://input');
        if ($raw === false || trim($raw) === '') {
            return [];
        }

        $decoded = json_decode($raw, true);
        if (!is_array($decoded)) {
            $this->jsonResponse([
                'success' => false,
                'message' => 'Format JSON tidak valid.',
            ], 400);
            exit;
        }

        return $decoded;
    }

    /**
     * Memvalidasi keberadaan field wajib yang tidak boleh kosong.
     *
     * @param array<string, mixed> $input
     * @param array<string, string> $requiredMap ['field' => 'Label yang ramah']
     * @return array<int, string>
     */
    protected function validateRequired(array $input, array $requiredMap): array
    {
        $errors = [];
        foreach ($requiredMap as $field => $label) {
            if (!isset($input[$field]) || trim((string) $input[$field]) === '') {
                $errors[] = "{$label} wajib diisi.";
            }
        }

        return $errors;
    }
}
