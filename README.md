# DapurKita — Manajemen Dapur dan Patungan Anak Kontrakan

Website manajemen dapur dan keuangan patungan penghuni kontrakan yang mendukung:
- **Frontend**: HTML5, CSS3, JavaScript ES6+, Fetch API, Async/Await, AbortController.
- **Tahap 3 (`backend/`)**: Backend REST API **PHP 8.2+ OOP murni** + Composer PSR-4 Autoloading + PDO MySQL.
- **Tahap 4 (`backend-laravel/`)**: Backend RESTful API menggunakan framework **Laravel 12** (MVC, Database Migration, Seeder, Eloquent ORM Model, API Controller, Routing `apiResource`, Validasi, CORS).
- **Tahap 5 & 6 (Integrasi Frontend + Autentikasi, RBAC & Upload File)**:
  - Autentikasi berbasis token menggunakan **Laravel Sanctum** (`register`, `login`, `logout`, `me`) terintegrasi langsung dengan halaman **Login / Register** dan penyimpanan token di `localStorage` pada frontend.
  - Pembatasan hak akses berbasis role (**RBAC**) melalui middleware `CheckRole` (`Admin` & `Penghuni`) sekaligus penyesuaian tampilan UI frontend (mode baca untuk `Penghuni`, CRUD penuh + upload/hapus bukti untuk `Admin`).
  - **Upload, Download, dan Hapus Bukti Pembayaran Patungan** secara aman dari UI Patungan menggunakan Laravel Storage (`local` private disk) dengan validasi tipe file (`jpg`, `jpeg`, `png`, `pdf`) dan ukuran maksimal `2 MB`.

---

## Struktur Folder

```text
Project-Web/
├── index.html                                    # Frontend UI DapurKita
├── style.css                                     # Desain responsif
├── script.js                                     # Integrasi Fetch API + Async/Await
├── README.md
├── backend/                                      # Backend Tahap 3 (PHP OOP Murni)
│   ├── DapurKita REST API (Tahap 3)/             # Koleksi request Postman
│   ├── database/dapurkita.sql
│   ├── public/index.php
│   ├── routes/api.php
│   └── src/ (Database, Interfaces, Models, Controllers)
└── backend-laravel/                              # Backend Laravel 12 (REST API + Sanctum + Upload)
    ├── app/
    │   ├── Http/
    │   │   ├── Controllers/Api/
    │   │   │   ├── AuthController.php
    │   │   │   ├── FoodStockController.php
    │   │   │   ├── CookingScheduleController.php
    │   │   │   ├── KitchenTaskController.php
    │   │   │   ├── ExpenseController.php
    │   │   │   └── ExpenseProofController.php
    │   │   └── Middleware/
    │   │       └── CheckRole.php
    │   └── Models/
    │       ├── User.php
    │       ├── FoodStock.php
    │       ├── CookingSchedule.php
    │       ├── KitchenTask.php
    │       └── Expense.php
    ├── bootstrap/app.php
    ├── config/
    │   ├── cors.php
    │   └── sanctum.php
    ├── database/
    │   ├── migrations/
    │   │   ├── 0001_01_01_000000_create_users_table.php
    │   │   ├── 2026_12_18_000001_create_food_stocks_table.php
    │   │   ├── 2026_12_18_000002_create_cooking_schedules_table.php
    │   │   ├── 2026_12_18_000003_create_kitchen_tasks_table.php
    │   │   ├── 2026_12_18_000004_create_expenses_table.php
    │   │   ├── 2026_12_24_143021_create_personal_access_tokens_table.php
    │   │   └── 2026_12_24_155829_add_proof_file_to_expenses_table.php
    │   └── seeders/DatabaseSeeder.php
    └── routes/api.php
```

---

## Cara Menjalankan Backend Laravel & Frontend

### 1. Siapkan Database MySQL
1. Jalankan **MySQL** melalui **XAMPP Control Panel**.
2. Buat database baru bernama `dapurkita_laravel_db` melalui phpMyAdmin (atau jalankan `CREATE DATABASE dapurkita_laravel_db;`).
3. Masuk ke folder `backend-laravel/`, salin `.env.example` menjadi `.env` (jika belum ada), lalu sesuaikan koneksi database:
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=dapurkita_laravel_db
   DB_USERNAME=root
   DB_PASSWORD=
   ```

### 2. Install Dependency, Generate Key, dan Jalankan Migration
```bash
cd backend-laravel
composer install
php artisan key:generate
php artisan migrate --seed
```

### 3. Jalankan Server Laravel & Frontend
1. Jalankan server API Laravel pada port `8000`:
   ```bash
   php artisan serve --port=8000
   ```
2. Jalankan frontend (buka `index.html` dengan **VS Code Live Server**, atau jalankan server lokal dari root project):
   ```bash
   php -S localhost:5500
   ```
3. Akses website di `http://localhost:5500` — frontend otomatis terhubung ke REST API Laravel di `http://localhost:8000/api`.

---

## Autentikasi & Hak Akses (Laravel Sanctum + RBAC)

Setiap endpoint yang dilindungi membutuhkan header:
```http
Authorization: Bearer <token>
Accept: application/json
```

- **Publik**: `/api/health`, `/api/register`, `/api/login`.
- **Authenticated (`auth:sanctum`)**: `/api/logout`, `/api/me`, dan melihat/mengunduh bukti pembayaran (`/api/expenses/{expense}/proof`).
- **Role `Admin`**: akses penuh CRUD untuk `food-stock`, `schedules`, `tasks`, `expenses`, serta upload dan hapus bukti pembayaran (`proof`).
- **Role `Penghuni`**: akses baca (`GET`) untuk melihat daftar `food-stock`, `schedules`, `tasks`, `expenses`, dan melihat/mengunduh bukti pembayaran.

---

## Fitur Upload Bukti Pembayaran Patungan

- **Validasi File**: wajib berupa file dengan format `jpg`, `jpeg`, `png`, atau `pdf` dan ukuran maksimal **2 MB** (`max:2048`).
- **Penyimpanan Aman**: file disimpan pada Laravel Storage disk `local` (`expense-proofs/`), bukan di folder `public`, sehingga tidak dapat diakses langsung tanpa autentikasi.
- **Penggantian & Penghapusan Otomatis**: saat Admin mengupload bukti baru untuk `expense` yang sama atau menghapus bukti pembayaran, file lama di storage otomatis dihapus dan kolom `proof_file` diperbarui.

---

## Daftar Endpoint RESTful API

| Modul | Method | Endpoint | Controller Laravel | Akses |
|---|---|---|---|---|
| Health | `GET` | `/api/health` | Closure (`routes/api.php`) | Publik |
| Auth | `POST` | `/api/register` | `AuthController@register` | Publik |
| Auth | `POST` | `/api/login` | `AuthController@login` | Publik |
| Auth | `POST` | `/api/logout` | `AuthController@logout` | `auth:sanctum` |
| Auth | `GET` | `/api/me` | Closure (`routes/api.php`) | `auth:sanctum` |
| Food Stock | `GET` | `/api/food-stock` | `FoodStockController@index` | `Admin`, `Penghuni` |
| Food Stock | `GET` | `/api/food-stock/{id}` | `FoodStockController@show` | `Admin` |
| Food Stock | `POST` | `/api/food-stock` | `FoodStockController@store` | `Admin` |
| Food Stock | `PUT` | `/api/food-stock/{id}` | `FoodStockController@update` | `Admin` |
| Food Stock | `DELETE` | `/api/food-stock/{id}` | `FoodStockController@destroy` | `Admin` |
| Cooking Schedule | `GET` | `/api/schedules` | `CookingScheduleController@index` | `Admin`, `Penghuni` |
| Cooking Schedule | `GET` | `/api/schedules/{id}` | `CookingScheduleController@show` | `Admin` |
| Cooking Schedule | `POST` | `/api/schedules` | `CookingScheduleController@store` | `Admin` |
| Cooking Schedule | `PUT` | `/api/schedules/{id}` | `CookingScheduleController@update` | `Admin` |
| Cooking Schedule | `DELETE` | `/api/schedules/{id}` | `CookingScheduleController@destroy` | `Admin` |
| Kitchen Tasks | `GET` | `/api/tasks` | `KitchenTaskController@index` | `Admin`, `Penghuni` |
| Kitchen Tasks | `GET` | `/api/tasks/{id}` | `KitchenTaskController@show` | `Admin` |
| Kitchen Tasks | `POST` | `/api/tasks` | `KitchenTaskController@store` | `Admin` |
| Kitchen Tasks | `PUT` | `/api/tasks/{id}` | `KitchenTaskController@update` | `Admin` |
| Kitchen Tasks | `DELETE` | `/api/tasks/{id}` | `KitchenTaskController@destroy` | `Admin` |
| Pooling (Expenses) | `GET` | `/api/expenses` | `ExpenseController@index` | `Admin`, `Penghuni` |
| Pooling (Expenses) | `GET` | `/api/expenses/{id}` | `ExpenseController@show` | `Admin` |
| Pooling (Expenses) | `POST` | `/api/expenses` | `ExpenseController@store` | `Admin` |
| Pooling (Expenses) | `DELETE` | `/api/expenses/{id}` | `ExpenseController@destroy` | `Admin` |
| Expense Proof | `POST` | `/api/expenses/{expense}/proof` | `ExpenseProofController@upload` | `Admin` |
| Expense Proof | `GET` | `/api/expenses/{expense}/proof` | `ExpenseProofController@view` | `auth:sanctum` |
| Expense Proof | `DELETE` | `/api/expenses/{expense}/proof` | `ExpenseProofController@delete` | `Admin` |

---

## Pengujian dengan Postman

Gunakan koleksi request di folder `backend/DapurKita REST API (Tahap 3)/` untuk menguji seluruh endpoint:
1. Jalankan `POST /api/register` atau `POST /api/login` untuk mendapatkan **Bearer Token**.
2. Pasang token pada tab **Authorization → Bearer Token** untuk menguji endpoint yang dilindungi.
3. Untuk upload bukti pembayaran (`POST /api/expenses/{expense}/proof`), pilih **Body → form-data**, tambahkan key `proof_file` bertipe **File**, lalu pilih file gambar (`jpg`/`jpeg`/`png`) atau `pdf` maksimal 2 MB.
4. Untuk mengunduh bukti pembayaran (`GET /api/expenses/{expense}/proof`), gunakan **Send and Download** di Postman.
