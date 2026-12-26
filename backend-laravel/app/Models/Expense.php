<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Expense extends Model
{
    protected $table = 'expenses';

    protected $fillable = [
        'name',
        'expense_date',
        'person',
        'amount',
        'proof_file',
    ];

    protected $casts = [
        'expense_date' => 'date:Y-m-d',
        'amount' => 'integer',
    ];

    public function toApiArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'date' => $this->expense_date ? $this->expense_date->format('Y-m-d') : '',
            'person' => $this->person,
            'amount' => (int) $this->amount,
            'proof_file' => $this->proof_file,
        ];
    }

    public static function getSplitSummary(): array
    {
        $total = (int) static::query()->sum('amount');
        $memberCount = max(1, (int) User::query()->where('is_active', true)->count() ?: 4);

        return [
            'total' => $total,
            'memberCount' => $memberCount,
            'perPerson' => (int) round($total / $memberCount),
        ];
    }
}
