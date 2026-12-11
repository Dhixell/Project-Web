# DapurKita — Manajemen Dapur dan Patungan Anak Kontrakan (Tahap 3)

Website manajemen dapur dan keuangan patungan penghuni kontrakan yang telah ditingkatkan dari **Tahap 2** (prototipe front-end `localStorage`) ke **Tahap 3 PJBL**: integrasi **REST API**, **JavaScript Asynchronous (Fetch API & Async/Await)**, **Backend PHP 8.2+ OOP**, dan **Database MySQL (PDO)**.

---

## Teknologi yang Digunakan

### Frontend
- **HTML5** (elemen semantik & atribut aksesibilitas)
- **CSS3** (CSS Grid, Flexbox, responsive breakpoints 1100px, 760px, 390px)
- **JavaScript ES6+**
- **Fetch API** & **Async/Await**
- **AbortController** (penanganan timeout request)
- **JSON**

### Backend & Database
- **PHP 8.2+** dengan konsep **Object-Oriented Programming (OOP)**
- **Composer** (PSR-4 Autoloading)
- **REST API** (JSON request/response & HTTP status code standar)
- **MySQL** dengan **PDO (PHP Data Objects)** dan *prepared statements*

---

## Struktur Folder

```text
manajemen-dapur-patungan/
├── index.html
├── style.css
├── script.js
├── README.md
└── backend/
    ├── composer.json
    ├── config/
    │   └── database.php
    ├── database/
    │   └── dapurkita.sql
    ├── public/
    │   ├── .htaccess
    │   └── index.php
    ├── routes/
    │   └── api.php
    └── src/
        ├── Controllers/
        │   ├── BaseController.php
        │   ├── CookingScheduleController.php
        │   ├── ExpenseController.php
        │   ├── FoodStockController.php
        │   └── KitchenTaskController.php
        ├── Database/
        │   └── Database.php
        ├── Interfaces/
        │   └── RepositoryInterface.php
        └── Models/
            ├── BaseModel.php
            ├── CookingSchedule.php
            ├── Expense.php
            ├── FoodStock.php
            └── KitchenTask.php
```

---

## Cara Instalasi

1. Pastikan **XAMPP** (Apache & MySQL), **PHP 8.2+**, dan **Composer** sudah terpasang di komputer Anda.
2. Buka folder `manajemen-dapur-patungan` di **VS Code**.
3. Masuk ke folder `backend` dan generate autoload Composer:
   ```bash
   cd backend
   composer dump-autoload
   ```

---

## Cara Konfigurasi Database

1. Jalankan layanan **MySQL** melalui **XAMPP Control Panel**.
2. Buka **phpMyAdmin** (`http://localhost/phpmyadmin`).
3. Buat database baru atau langsung impor file `backend/database/dapurkita.sql` (file SQL sudah menyertakan `CREATE DATABASE IF NOT EXISTS dapurkita_db`, struktur 5 tabel: `users`, `food_stocks`, `cooking_schedules`, `kitchen_tasks`, `expenses`, serta data awal).
4. Jika konfigurasi MySQL Anda berbeda dari default XAMPP (`host: 127.0.0.1`, `port: 3306`, `user: root`, `password: ""`), sesuaikan file `backend/config/database.php` atau atur environment variable `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS`.

---

## Cara Menjalankan Backend PHP & Frontend

### Opsi 1: PHP Built-in Server + VS Code Live Server (Direkomendasikan)
1. Jalankan server API PHP dari folder `manajemen-dapur-patungan`:
   ```bash
   php -S localhost:8000 -t backend/public
   ```
2. Buka `index.html` di VS Code menggunakan ekstensi **Live Server** (`Open with Live Server`).
3. Frontend akan otomatis berkomunikasi dengan `http://localhost:8000/api`.

### Opsi 2: XAMPP Apache
1. Salin atau letakkan folder `manajemen-dapur-patungan` ke dalam `C:\xampp\htdocs\manajemen-dapur-patungan`.
2. Jalankan **Apache** dan **MySQL** di XAMPP Control Panel.
3. Akses `http://localhost/manajemen-dapur-patungan/` di browser.

---

## Daftar Endpoint API

Semua endpoint mengirim dan menerima data berformat `application/json`.

### Food Stock
| Method | Endpoint | Deskripsi |
|---|---|---|
| `GET` | `/api/food-stock` | Mengambil seluruh data stok makanan |
| `POST` | `/api/food-stock` | Menambahkan bahan makanan baru |
| `PUT` | `/api/food-stock/{id}` | Memperbarui data atau menambah jumlah (`{"increment": 1}`) |
| `DELETE` | `/api/food-stock/{id}` | Menghapus bahan makanan |

### Cooking Schedule
| Method | Endpoint | Deskripsi |
|---|---|---|
| `GET` | `/api/schedules` | Mengambil seluruh jadwal memasak |
| `POST` | `/api/schedules` | Menambahkan jadwal memasak baru |
| `PUT` | `/api/schedules/{id}` | Memperbarui jadwal memasak |
| `DELETE` | `/api/schedules/{id}` | Menghapus jadwal memasak |

### Kitchen Tasks
| Method | Endpoint | Deskripsi |
|---|---|---|
| `GET` | `/api/tasks` | Mengambil seluruh tugas dapur |
| `POST` | `/api/tasks` | Menambahkan tugas dapur baru |
| `PUT` | `/api/tasks/{id}` | Memperbarui status (`done`) atau detail tugas |
| `DELETE` | `/api/tasks/{id}` | Menghapus tugas dapur |

### Pooling (Patungan)
| Method | Endpoint | Deskripsi |
|---|---|---|
| `GET` | `/api/expenses` | Mengambil seluruh transaksi & ringkasan pembagian rata |
| `POST` | `/api/expenses` | Mencatat pengeluaran baru |
| `DELETE` | `/api/expenses/{id}` | Menghapus transaksi pengeluaran |

---

## Cara Pengujian API

Anda dapat menguji endpoint menggunakan `curl` atau Postman/Thunder Client setelah server PHP dan MySQL aktif:

```bash
# 1. Cek status API
curl http://localhost:8000/api/health

# 2. Ambil semua stok makanan
curl http://localhost:8000/api/food-stock

# 3. Tambah stok makanan
curl -X POST http://localhost:8000/api/food-stock ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Tomat\",\"category\":\"Sayuran\",\"qty\":4,\"unit\":\"buah\"}"

# 4. Tambah +1 stok berdasarkan ID
curl -X PUT http://localhost:8000/api/food-stock/1 ^
  -H "Content-Type: application/json" ^
  -d "{\"increment\":1}"

# 5. Hapus stok berdasarkan ID
curl -X DELETE http://localhost:8000/api/food-stock/1
```

---

## Penjelasan Implementasi PHP OOP

Backend DapurKita dirancang menggunakan prinsip **Object-Oriented Programming (OOP)**:

1. **Namespace & Composer PSR-4 Autoloading**  
   Seluruh class berada di bawah namespace `App\*` (`App\Database`, `App\Interfaces`, `App\Models`, `App\Controllers`) dan dimuat otomatis oleh `backend/vendor/autoload.php`.
2. **Interface (`RepositoryInterface`)**  
   Mendefinisikan kontrak standar (`findAll`, `findById`, `create`, `update`, `delete`) agar seluruh Model memiliki antarmuka operasi data yang konsisten.
3. **Inheritance (`BaseModel` & `BaseController`)**  
   - `FoodStock`, `CookingSchedule`, `KitchenTask`, dan `Expense` mewarisi `BaseModel` sehingga logika umum seperti `findById()` dan `delete()` tidak ditulis berulang.
   - Seluruh Controller mewarisi `BaseController` untuk penggunaan ulang `jsonResponse()`, `getJsonInput()`, dan `validateRequired()`.
4. **Encapsulation & Constructor Dependency Injection**  
   Properti sensitif seperti koneksi PDO (`private ?PDO $connection`, `protected PDO $db`) dan model di Controller (`private FoodStock $model`) disembunyikan dengan visibility `private`/`protected` dan disuntikkan melalui `__construct()`.
5. **Keamanan Database (PDO Prepared Statements)**  
   Seluruh query yang menerima input pengguna menggunakan *prepared statements* (`$this->db->prepare(...)` + `execute([...])`) untuk mencegah SQL Injection.
