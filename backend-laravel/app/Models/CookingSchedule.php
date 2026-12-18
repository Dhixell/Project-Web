<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CookingSchedule extends Model
{
    protected $table = 'cooking_schedules';

    protected $fillable = [
        'schedule_date',
        'meal',
        'person',
        'cook_time',
    ];

    protected $casts = [
        'schedule_date' => 'date:Y-m-d',
    ];

    public function toApiArray(): array
    {
        return [
            'id' => $this->id,
            'date' => $this->schedule_date ? $this->schedule_date->format('Y-m-d') : '',
            'meal' => $this->meal,
            'person' => $this->person,
            'time' => $this->cook_time,
        ];
    }
}
