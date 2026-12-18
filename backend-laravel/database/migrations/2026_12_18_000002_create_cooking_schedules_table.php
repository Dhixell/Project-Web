<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cooking_schedules', function (Blueprint $table) {
            $table->id();
            $table->date('schedule_date');
            $table->string('meal', 150);
            $table->string('person', 100);
            $table->string('cook_time', 20);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cooking_schedules');
    }
};
