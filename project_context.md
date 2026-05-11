# Formify Inc. - LKS Web Technologies

## Pendahuluan

Perusahaan **Formify Inc.** menunjuk Anda sebagai Web Developer untuk membangun sebuah website yang memungkinkan pengguna membuat formulir secara dinamis berdasarkan tipe pertanyaan seperti:

- Short Answer
- Paragraph
- Date
- Multiple Choice
- Dropdown
- Checkboxes

Pengguna dapat:

- Membuat form
- Membagikan link form
- Mengirim response
- Melihat seluruh response

---

# Deskripsi Proyek

Terdapat 2 fase:

## Fase 1

Membuat RESTful API menggunakan Laravel.

## Fase 2

Membangun frontend menggunakan salah satu framework:

- React
- Vue
- Angular

Data frontend harus berasal dari REST API yang dibuat.

---

# File yang Disediakan

- `Formify.sql`

Berisi:

- Struktur database
- Dummy data

---

# Kredensial Login

| Nama   | Email                    | Password  |
| ------ | ------------------------ | --------- |
| User 1 | user1@webtech.id        | password1 |
| User 2 | user2@webtech.id        | password2 |
| User 3 | user3@worldskills.org   | password3 |

---

# Fase 1 - RESTful API

# 1. Authentication

Access token dikirim melalui:

```http
Authorization: Bearer <accessToken>
```

---

## Login

### Endpoint

```http
POST /api/v1/auth/login
```

### Request Body

```json
{
  "email": "user1@webtech.id",
  "password": "password1"
}
```

### Validation

#### email

- required
- valid email

#### password

- required
- minimum 5 characters

---

### Success Response

```json
{
  "message": "Login success",
  "user": {
    "name": "User 1",
    "email": "user1@webtech.id",
    "accessToken": "TOKEN"
  }
}
```

---

### Invalid Field Response

```json
{
  "message": "Invalid field",
  "errors": {
    "email": [
      "The email must be a valid email address."
    ],
    "password": [
      "The password field is required."
    ]
  }
}
```

---

### Invalid Credential Response

```json
{
  "message": "Email or password incorrect"
}
```

---

## Logout

### Endpoint

```http
POST /api/v1/auth/logout
```

### Headers

```http
Authorization: Bearer <accessToken>
```

---

### Success Response

```json
{
  "message": "Logout success"
}
```

---

### Invalid Token Response

```json
{
  "message": "Unauthenticated."
}
```

---

# 2. Form

User dapat:

- Membuat form
- Melihat semua form
- Melihat detail form

---

## Create Form

### Endpoint

```http
POST /api/v1/forms
```

### Headers

```http
Authorization: Bearer <accessToken>
```

### Request Body

```json
{
  "name": "Stacks of Web Tech Members",
  "slug": "member-stacks",
  "allowed_domains": ["webtech.id"],
  "description": "To collect all of favorite stacks",
  "limit_one_response": true
}
```

---

### Validation

#### name

- required

#### slug

- required
- unique
- hanya alfanumerik + dash (-) + dot (.)
- tanpa spasi

#### allowed_domains

- must be array

---

### Success Response

```json
{
  "message": "Create form success",
  "form": {
    "name": "Stacks of Web Tech Members",
    "slug": "member-stacks",
    "description": "To collect all of favorite..",
    "limit_one_response": true,
    "creator_id": 1,
    "id": 3
  }
}
```

---

### Invalid Field Response

```json
{
  "message": "Invalid field",
  "errors": {
    "name": [
      "The name field is required."
    ],
    "slug": [
      "The slug has already been taken."
    ],
    "allowed_domains": [
      "The allowed domains must be an array."
    ]
  }
}
```

---

### Invalid Token Response

```json
{
  "message": "Unauthenticated."
}
```

---

## Get All Forms

### Endpoint

```http
GET /api/v1/forms
```

### Headers

```http
Authorization: Bearer <accessToken>
```

---

### Success Response

```json
{
  "message": "Get all forms success",
  "forms": []
}
```

---

## Detail Form

### Endpoint

```http
GET /api/v1/forms/{form_slug}
```

### Headers

```http
Authorization: Bearer <accessToken>
```

---

### Success Response

```json
{
  "message": "Get form success",
  "form": {
    "id": 1,
    "name": "Biodata - Web Tech Members",
    "slug": "biodata",
    "description": "To save web tech members data",
    "limit_one_response": 1,
    "creator_id": 1,
    "allowed_domains": [
      "webtech.id"
    ],
    "questions": []
  }
}
```

---

### Form Not Found

```json
{
  "message": "Form not found"
}
```

---

### Forbidden Access

```json
{
  "message": "Forbidden access"
}
```

---

### Invalid Token

```json
{
  "message": "Unauthenticated."
}
```

---

# 3. Question

User dapat:

- Menambah pertanyaan
- Menghapus pertanyaan

---

## Supported Question Types

1. short answer
2. paragraph
3. date
4. multiple choice
5. dropdown
6. checkboxes

---

## Add Question

### Endpoint

```http
POST /api/v1/forms/{form_slug}/questions
```

### Headers

```http
Authorization: Bearer <accessToken>
```

### Request Body

```json
{
  "name": "Most Favorite JS Framework",
  "choice_type": "multiple choice",
  "choices": [
    "React JS",
    "Vue JS",
    "Angular JS",
    "Svelte"
  ],
  "is_required": true
}
```

---

### Validation

#### name

- required

#### choice_type

- required
- allowed values:
  - short answer
  - paragraph
  - date
  - multiple choice
  - dropdown
  - checkboxes

#### choices

- required jika:
  - multiple choice
  - dropdown
  - checkboxes

---

### Success Response

```json
{
  "message": "Add question success",
  "question": {
    "name": "Most Favorite JS Framework",
    "choice_type": "multiple choice",
    "is_required": true,
    "choices": "React JS,Vue JS,Angular JS,Svelte",
    "form_id": 3,
    "id": 10
  }
}
```

---

### Invalid Field Response

```json
{
  "message": "Invalid field",
  "errors": {
    "name": [
      "The name field is required."
    ],
    "choice_type": [
      "The choice type field is required."
    ],
    "choices": [
      "The choices must be an array.",
      "The choices must be a string."
    ]
  }
}
```

---

### Form Not Found

```json
{
  "message": "Form not found"
}
```

---

### Forbidden Access

```json
{
  "message": "Forbidden access"
}
```

---

### Invalid Token

```json
{
  "message": "Unauthenticated."
}
```

---

## Delete Question

### Endpoint

```http
DELETE /api/v1/forms/{form_slug}/questions/{question_id}
```

### Headers

```http
Authorization: Bearer <accessToken>
```

---

### Success Response

```json
{
  "message": "Remove question success"
}
```

---

### Question Not Found

```json
{
  "message": "Question not found"
}
```

---

### Form Not Found

```json
{
  "message": "Form not found"
}
```

---

### Forbidden Access

```json
{
  "message": "Forbidden access"
}
```

---

### Invalid Token

```json
{
  "message": "Unauthenticated."
}
```

---

# 4. Response

Rules:

- Jika `limit_one_response = true`, user tidak boleh submit dua kali.
- Hanya email domain tertentu yang boleh submit.
- Jika `allowed_domains` kosong, form menjadi public.

---

## Submit Response

### Endpoint

```http
POST /api/v1/forms/{form_slug}/responses
```

### Headers

```http
Authorization: Bearer <accessToken>
```

### Request Body

```json
{
  "answers": [
    {
      "question_id": 1,
      "value": "Ica Amalia"
    },
    {
      "question_id": 2,
      "value": "Bandung"
    }
  ]
}
```

---

### Validation

#### answers

- must be array

#### question value

- required jika pertanyaan required

---

### Success Response

```json
{
  "message": "Submit response success"
}
```

---

### Duplicate Submit Response

```json
{
  "message": "You can not submit form twice"
}
```

---

### Invalid Token

```json
{
  "message": "Unauthenticated."
}
```

---

## Get All Responses

### Endpoint

```http
GET /api/v1/forms/{form_slug}/responses
```

### Headers

```http
Authorization: Bearer <accessToken>
```

---

### Success Response

```json
{
  "message": "Get responses success",
  "responses": []
}
```

---

### Form Not Found

```json
{
  "message": "Form not found"
}
```

---

### Forbidden Access

```json
{
  "message": "Forbidden access"
}
```

---

### Invalid Token

```json
{
  "message": "Unauthenticated."
}
```

---

# Fase 2 - Frontend

Gunakan:

- React
- Vue

---

# Halaman dan Fitur

## Login & Logout

- User bisa login
- Error alert jika gagal
- Logout button di navbar

---

## Home

- Menampilkan list form

---

## Create Form

Field:

- name
- slug
- description
- allowed domains
- limit one response

Rules:

- name required
- slug required

---

## Detail Form

### General

- Detail tampil benar
- Link form tampil
- Bisa copy link

### Questions

- Pertanyaan tampil
- Input disabled setelah dibuat
- Bisa tambah pertanyaan
- Choices hanya muncul untuk:
  - multiple choice
  - dropdown
  - checkboxes
- Bisa hapus pertanyaan

### Responses

- Table response tampil
- Total response tampil

---

## Submit Form

- Menampilkan:
  - name
  - description
  - user email
- Pertanyaan tampil
- Submit disabled jika required field kosong
- Tidak boleh submit 2x jika limit aktif
- Forbidden page jika tidak punya akses

---

# Instruksi Pengerjaan

## Backend

Simpan di:

```txt
SERVER_MODULE/backend
```

---

## Frontend

Simpan di:

```txt
SERVER_MODULE/frontend
```

---

## Build Production

Simpan hasil build di:

```txt
SERVER_MODULE/frontend/build
```

---

## Notes

- Gunakan REST API yang dibuat
- Jangan ignore folder `/build`
- Commit & push GitHub minimal setiap 30 menit

---

# ERD

(ERD tersedia di dokumen PDF)
