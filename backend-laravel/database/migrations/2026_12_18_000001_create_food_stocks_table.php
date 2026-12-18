<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('food_stocks', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('category', 100);
            $table->integer('qty')->default(1);
            $table->string('unit', 50);
            $table->string('emoji', 16)->default('🥬');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('food_stocks');
    }
};
