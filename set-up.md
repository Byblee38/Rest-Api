# Setup Project Formify (LKS Web Technologies)

## Tech Stack

### Backend

* Laravel
* Laravel Sanctum
* MySQL

### Frontend

* React + Vite
* Tailwind CSS
* Axios
* React Router DOM

---

# Struktur Folder

```txt
SERVER_MODULE/
├── backend/
└── frontend/
```

---

# BACKEND SETUP (Laravel)

## 1. Create Laravel Project

```bash
composer create-project laravel/laravel backend
```

Masuk ke folder:

```bash
cd backend
```

---

## 2. Install Laravel Sanctum

```bash
composer require laravel/sanctum
```

Publish Sanctum:

```bash
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
```

Run migration:

```bash
php artisan migrate
```

---

## 3. Setup Database

Edit file:

```env
.env
```

Isi database configuration:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=formify
DB_USERNAME=root
DB_PASSWORD=
```

---

## 4. Import Database SQL

Buat database:

```sql
CREATE DATABASE formify;
```

Import file SQL:

```bash
mysql -u root -p formify < Formify.sql
```

Atau import menggunakan phpMyAdmin.

---

## 5. Run Laravel Server

```bash
php artisan serve
```

Backend URL:

```txt
http://127.0.0.1:8000
```

---

# FRONTEND SETUP (React + Vite)

## 1. Create React Project

```bash
npm create vite@latest frontend
```

Pilih:

* React
* JavaScript

Masuk ke folder frontend:

```bash
cd frontend
```

---

## 2. Install Dependency

```bash
npm install
```

---

## 3. Install Tailwind CSS

```bash
npm install tailwindcss @tailwindcss/vite
```

---

## 4. Setup Vite Config

Edit:

```txt
vite.config.js
```

Isi:

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

---

## 5. Setup Tailwind CSS

Edit file:

```txt
src/index.css
```

Isi:

```css
@import "tailwindcss";
```

---

## 6. Install Axios & Router

```bash
npm install axios react-router-dom
```

Optional:

```bash
npm install react-hot-toast
```

---

## 7. Run Frontend

```bash
npm run dev
```

Frontend URL:

```txt
http://localhost:5173
```

---

# Recommended Backend Features

* Login
* Logout
* Get Forms
* Create Form
* Detail Form
* Add Question
* Delete Question
* Submit Response
* Get Responses
* Auth Middleware
* Domain Validation
* Limit One Response

---

# Recommended Frontend Pages

* Login Page
* Home Page
* Create Form Page
* Detail Form Page
* Submit Form Page
* Responses Page
* Forbidden Access Page

---

# Suggested Workflow

1. Setup Laravel
2. Import SQL
3. Create Authentication API
4. Test API using Postman
5. Create Form API
6. Create Question API
7. Create Response API
8. Build Frontend React
9. Connect Frontend to API
10. Build Production

---

# Production Build

Build frontend:

```bash
npm run build
```

Hasil build akan berada di:

```txt
frontend/dist
```

Rename/copy ke:

```txt
SERVER_MODULE/frontend/build
```

---

# Important Notes

* Jangan lupa commit dan push GitHub minimal setiap 30 menit.
* Pastikan folder build tidak masuk `.gitignore`.
* Gunakan Bearer Token untuk authentication.
* Gunakan REST API dari Laravel untuk frontend React.

