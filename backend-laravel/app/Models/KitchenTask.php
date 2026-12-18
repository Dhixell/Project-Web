<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class KitchenTask extends Model
{
    protected $table = 'kitchen_tasks';

    protected $fillable = [
        'title',
        'person',
        'due',
        'done',
    ];

    protected $casts = [
        'done' => 'boolean',
    ];

    public function toApiArray(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'person' => $this->person,
            'due' => $this->due,
            'done' => (bool) $this->done,
        ];
    }
}
