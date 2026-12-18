# DapurKita — Manajemen Dapur dan Patungan Anak Kontrakan (Tahap 3 & Tahap 4)

Website manajemen dapur dan keuangan patungan penghuni kontrakan yang mendukung:
- **Frontend**: HTML5, CSS3, JavaScript ES6+, Fetch API, Async/Await, AbortController.
- **Tahap 3 (`backend/`)**: Backend REST API **PHP 8.2+ OOP murni** + Composer PSR-4 Autoloading + PDO MySQL.
- **Tahap 4 (`backend-laravel/`)**: Backend RESTful API menggunakan framework **Laravel 12** (MVC, Database Migration, Seeder, Eloquent ORM Model, API Controller, Routing `apiResource`, Validasi, dan CORS).

---

## Struktur Folder

```text
manajemen-dapur-patungan/
├── index.html                        # Frontend UI DapurKita
├── style.css                         # Desain responsif
├── script.js                         # Integrasi Fetch API + Async/Await
├── README.md
├── backend/                          # Backend Tahap 3 (PHP OOP Murni)
│   ├── DapurKita_API.postman_collection.json
│   ├── database/dapurkita.sql
│   ├── public/index.php
│   ├── routes/api.php
│   └── src/ (Database, Interfaces, Models, Controllers)
└── backend-laravel/                  # Backend Tahap 4 (Framework Laravel 12)
    ├── app/
    │   ├── Http/Controllers/Api/
    │   │   ├── FoodStockController.php
    │   │   ├── CookingScheduleController.php
    │   │   ├── KitchenTaskController.php
    │   │   └── ExpenseController.php
    │   └── Models/
    │       ├── User.php
    │       ├── FoodStock.php
    │       ├── CookingSchedule.php
    │       ├── KitchenTask.php
    │       └── Expense.php
    ├── config/cors.php
    ├── database/
    │   ├── migrations/
    │   │   ├── 0001_01_01_000000_create_users_table.php
    │   │   ├── 2026_12_18_000001_create_food_stocks_table.php
    │   │   ├── 2026_12_18_000002_create_cooking_schedules_table.php
    │   │   ├── 2026_12_18_000003_create_kitchen_tasks_table.php
    │   │   └── 2026_12_18_000004_create_expenses_table.php
    │   └── seeders/DatabaseSeeder.php
    └── routes/api.php
```

---

## Cara Menjalankan Tahap 4 (Laravel REST API + Frontend)

### 1. Siapkan Database MySQL
1. Jalankan **MySQL** melalui **XAMPP Control Panel**.
2. Buat database baru bernama `dapurkita_laravel_db` melalui phpMyAdmin (atau jalankan `CREATE DATABASE dapurkita_laravel_db;`).
3. Konfigurasi koneksi di `backend-laravel/.env`:
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=dapurkita_laravel_db
   DB_USERNAME=root
   DB_PASSWORD=
   ```

### 2. Jalankan Migration & Seeder Laravel
Masuk ke folder `backend-laravel/` lalu jalankan:
```bash
cd manajemen-dapur-patungan/backend-laravel
php artisan migrate --seed
```

### 3. Jalankan Server Laravel & Frontend
1. Jalankan server API Laravel pada port `8000`:
   ```bash
   php artisan serve --port=8000
   ```
2. Jalankan frontend (buka `index.html` dengan **VS Code Live Server**, atau jalankan server lokal dari folder `manajemen-dapur-patungan/`):
   ```bash
   php -S localhost:5500
   ```
3. Akses website di `http://localhost:5500` — frontend otomatis terhubung ke REST API Laravel di `http://localhost:8000/api`.

---

## Daftar Endpoint RESTful API (Tahap 3 & Tahap 4)

| Modul | Method | Endpoint | Controller Laravel |
|---|---|---|---|
| Health | `GET` | `/api/health` | Closure (`routes/api.php`) |
| Food Stock | `GET` | `/api/food-stock` | `FoodStockController@index` |
| Food Stock | `GET` | `/api/food-stock/{id}` | `FoodStockController@show` |
| Food Stock | `POST` | `/api/food-stock` | `FoodStockController@store` |
| Food Stock | `PUT` | `/api/food-stock/{id}` | `FoodStockController@update` |
| Food Stock | `DELETE` | `/api/food-stock/{id}` | `FoodStockController@destroy` |
| Cooking Schedule | `GET` | `/api/schedules` | `CookingScheduleController@index` |
| Cooking Schedule | `GET` | `/api/schedules/{id}` | `CookingScheduleController@show` |
| Cooking Schedule | `POST` | `/api/schedules` | `CookingScheduleController@store` |
| Cooking Schedule | `PUT` | `/api/schedules/{id}` | `CookingScheduleController@update` |
| Cooking Schedule | `DELETE` | `/api/schedules/{id}` | `CookingScheduleController@destroy` |
| Kitchen Tasks | `GET` | `/api/tasks` | `KitchenTaskController@index` |
| Kitchen Tasks | `GET` | `/api/tasks/{id}` | `KitchenTaskController@show` |
| Kitchen Tasks | `POST` | `/api/tasks` | `KitchenTaskController@store` |
| Kitchen Tasks | `PUT` | `/api/tasks/{id}` | `KitchenTaskController@update` |
| Kitchen Tasks | `DELETE` | `/api/tasks/{id}` | `KitchenTaskController@destroy` |
| Pooling (Expenses) | `GET` | `/api/expenses` | `ExpenseController@index` |
| Pooling (Expenses) | `GET` | `/api/expenses/{id}` | `ExpenseController@show` |
| Pooling (Expenses) | `POST` | `/api/expenses` | `ExpenseController@store` |
| Pooling (Expenses) | `DELETE` | `/api/expenses/{id}` | `ExpenseController@destroy` |

---

## Pengujian dengan Postman

Impor file `backend/DapurKita_API.postman_collection.json` ke **Postman** untuk menguji seluruh endpoint CRUD dan error handling (`422` & `404`) secara langsung terhadap backend Tahap 3 maupun Tahap 4 (Laravel).
