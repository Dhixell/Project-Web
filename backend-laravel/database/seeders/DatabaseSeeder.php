<?php

namespace Database\Seeders;

use App\Models\CookingSchedule;
use App\Models\Expense;
use App\Models\FoodStock;
use App\Models\KitchenTask;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Penghuni kontrakan (4 penghuni aktif)
        DB::table('users')->insert([
            [
                'name' => 'Axell',
                'email' => 'axell@dapurkita.local',
                'role' => 'Ketua kontrakan',
                'avatar_initial' => 'A',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Habibi',
                'email' => 'habibi@dapurkita.local',
                'role' => 'Penghuni',
                'avatar_initial' => 'H',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Ahmad Rizqi',
                'email' => 'rizqi@dapurkita.local',
                'role' => 'Penghuni',
                'avatar_initial' => 'A',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Ryfaathir',
                'email' => 'ryfaathir@dapurkita.local',
                'role' => 'Penghuni',
                'avatar_initial' => 'R',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);

        // 2. Data awal stok makanan
        $stocks = [
            ['name' => 'Beras', 'category' => 'Sembako', 'qty' => 5, 'unit' => 'kg', 'emoji' => '🍚', 'updated_at' => now()],
            ['name' => 'Telur', 'category' => 'Protein', 'qty' => 8, 'unit' => 'butir', 'emoji' => '🥚', 'updated_at' => now()],
            ['name' => 'Minyak goreng', 'category' => 'Sembako', 'qty' => 1, 'unit' => 'liter', 'emoji' => '🫗', 'updated_at' => now()->subDay()],
            ['name' => 'Mi instan', 'category' => 'Makanan cepat saji', 'qty' => 10, 'unit' => 'bungkus', 'emoji' => '🍜', 'updated_at' => now()->subDay()],
            ['name' => 'Bawang merah', 'category' => 'Bumbu', 'qty' => 2, 'unit' => 'ons', 'emoji' => '🧅', 'updated_at' => now()->subDays(2)],
            ['name' => 'Gula', 'category' => 'Sembako', 'qty' => 3, 'unit' => 'kg', 'emoji' => '🧂', 'updated_at' => now()->subDays(2)],
        ];
        foreach ($stocks as $stock) {
            FoodStock::create($stock);
        }

        // 3. Data awal jadwal memasak
        $schedules = [
            ['schedule_date' => now()->toDateString(), 'meal' => 'Nasi goreng dan telur', 'person' => 'Axell', 'cook_time' => '18.00'],
            ['schedule_date' => now()->addDay()->toDateString(), 'meal' => 'Sayur sop dan tempe', 'person' => 'Habibi', 'cook_time' => '18.30'],
            ['schedule_date' => now()->addDays(2)->toDateString(), 'meal' => 'Ayam kecap', 'person' => 'Ahmad Rizqi', 'cook_time' => '19.00'],
        ];
        foreach ($schedules as $schedule) {
            CookingSchedule::create($schedule);
        }

        // 4. Data awal tugas dapur
        $tasks = [
            ['title' => 'Membersihkan kompor', 'person' => 'Axell', 'due' => 'Hari ini', 'done' => false],
            ['title' => 'Mencuci peralatan makan', 'person' => 'Habibi', 'due' => 'Hari ini', 'done' => true],
            ['title' => 'Membuang sampah dapur', 'person' => 'Ahmad Rizqi', 'due' => 'Besok', 'done' => false],
            ['title' => 'Mengepel lantai dapur', 'person' => 'Ryfaathir', 'due' => 'Besok', 'done' => false],
        ];
        foreach ($tasks as $task) {
            KitchenTask::create($task);
        }

        // 5. Data awal pengeluaran patungan
        $expenses = [
            ['name' => 'Belanja bahan makanan', 'expense_date' => now()->subDay()->toDateString(), 'person' => 'Axell', 'amount' => 250000],
            ['name' => 'Gas LPG', 'expense_date' => now()->subDays(3)->toDateString(), 'person' => 'Habibi', 'amount' => 200000],
        ];
        foreach ($expenses as $expense) {
            Expense::create($expense);
        }
    }
}
