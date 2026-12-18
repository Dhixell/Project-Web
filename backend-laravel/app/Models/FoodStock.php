<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FoodStock extends Model
{
    protected $table = 'food_stocks';

    protected $fillable = [
        'name',
        'category',
        'qty',
        'unit',
        'emoji',
    ];

    protected $casts = [
        'qty' => 'integer',
    ];

    public function toApiArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'category' => $this->category,
            'qty' => (int) $this->qty,
            'unit' => $this->unit,
            'emoji' => $this->emoji ?: '🥬',
            'updated' => $this->formatUpdatedLabel(),
            'updated_at' => $this->updated_at?->toDateTimeString(),
        ];
    }

    private function formatUpdatedLabel(): string
    {
        if (!$this->updated_at) {
            return 'Hari ini';
        }

        $diffSeconds = now()->getTimestamp() - $this->updated_at->getTimestamp();
        if ($diffSeconds < 300) {
            return 'Baru saja';
        }

        $days = (int) $this->updated_at->copy()->startOfDay()->diffInDays(now()->startOfDay(), false);

        return match (true) {
            $days <= 0 => 'Hari ini',
            $days === 1 => 'Kemarin',
            default => "{$days} hari lalu",
        };
    }
}
