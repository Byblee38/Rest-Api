# Dokumentasi Project Form Builder (Frontend & Backend)

---

## 10. Kode Lengkap (Detail, Siap Copas)

### Backend: Controllers

File: backend/app/Http/Controllers/Api/v1/AuthController.php
```php
<?php

namespace App\Http\Controllers\Api\v1;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $validasi = $request->validate([
            'email' => 'required|email',
            'password' => 'required|min:5'
        ]);

        if (!Auth::attempt($validasi)) {
            return response()->json([
                'message' => 'Email or password incorrect'
            ], 401);
        }

        $user = Auth::user();

        $token = $user->createToken('token_auth')->plainTextToken;

        return response()->json([
            'message' => 'Login success',
            'user' => [
                'name' => $user->name,
                'email' => $user->email,
                'accessToken' => $token
            ]
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json([
            'message' => 'Logout success'
        ]);
    }
}
```

File: backend/app/Http/Controllers/Api/v1/FormController.php
```php
<?php

namespace App\Http\Controllers\Api\v1;

use App\Http\Controllers\Controller;
use App\Models\AllowedDomain;
use App\Models\Form;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class FormController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {

        $form = Form::where('creator_id', $request->user()->id)->get();

        return response()->json([
            'message' => 'Get all forms success',
            'forms' => $form,
        ]);
    }//

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required',
            'slug' => ['required', 'unique:forms', 'regex:/^[A-Za-z0-9.-]+$/'],
            'allowed_domains' => 'array',
            'allowed_domains.*' => 'string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Invalid field',
                'errors'  => $validator->errors(),
            ], 422);
        }

        $form = Form::create([
            'name'               => $request->name,
            'slug'               => $request->slug,
            'description'        => $request->description,
            'limit_one_response' => $request->limit_one_response ?? false,
            'creator_id'         => $request->user()->id,
        ]);

        if ($request->filled('allowed_domains')) {
            foreach ($request->allowed_domains as $domain) {
                AllowedDomain::create([
                    'form_id' => $form->id,
                    'domain'  => $domain,
                ]);
            }
        }

        return response()->json([
            'message' => 'Create form success',
            'form' => $form,
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, $slug)
    {

        $form = Form::where('slug', $slug)->first();

        if (!$form) {
            return response()->json([
                'message' => 'Form not found'
            ], 404);
        }

        $domains = $form->allowedDomains->pluck('domain')->toArray();

        if (!empty($domains) && $form->creator_id !== $request->user()->id) {
            $userDomain = explode('@', $request->user()->email)[1];

            if (!in_array($userDomain, $domains)) {
                return response()->json([
                    'message' => 'Forbidden access'
                ], 403);
            }
        }

        return response()->json([
            'message' => 'Get form success',
            'form'    => [
                ...$form->toArray(),
                'allowed_domains' => $domains,
                'questions'       => $form->questions,
            ],
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
```

File: backend/app/Http/Controllers/Api/v1/QuestionController.php
```php
<?php

namespace App\Http\Controllers\Api\v1;

use App\Http\Controllers\Controller;
use App\Models\Form;
use App\Models\Question;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class QuestionController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $form = Form::where('slug', $request->route('slug'))->first();

        if (!$form) {
            return response()->json([
                'message' => 'Form not found'
            ], 404);
        }

        if ($form->creator_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Forbidden access'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'required',
            'choice_type' => 'required|in:short answer,paragraph,date,multiple choice,dropdown,checkboxes',
            'choices' => 'array',
            'choices.*' => 'string',
            'is_required' => 'boolean',
        ]);

        $validator->after(function ($validator) use ($request) {
            $choiceTypes = ['multiple choice', 'dropdown', 'checkboxes'];
            $choiceType = $request->input('choice_type');
            $choices = $request->input('choices');

            if (in_array($choiceType, $choiceTypes, true) && empty($choices)) {
                $validator->errors()->add('choices', 'The choices field is required.');
            }
        });

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Invalid field',
                'errors' => $validator->errors(),
            ], 422);
        }

        $choices = $request->input('choices');
        if (is_array($choices)) {
            $choices = implode(',', $choices);
        }

        $question = Question::create([
            'form_id' => $form->id,
            'name' => $request->name,
            'choice_type' => $request->choice_type,
            'choices' => $choices,
            'is_required' => $request->boolean('is_required'),
        ]);

        return response()->json([
            'message' => 'Add question success',
            'question' => $question,
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $form = Form::where('slug', request()->route('slug'))->first();

        if (!$form) {
            return response()->json([
                'message' => 'Form not found'
            ], 404);
        }

        if ($form->creator_id !== request()->user()->id) {
            return response()->json([
                'message' => 'Forbidden access'
            ], 403);
        }

        $question = Question::where('id', $id)
            ->where('form_id', $form->id)
            ->first();

        if (!$question) {
            return response()->json([
                'message' => 'Question not found'
            ], 404);
        }

        $question->delete();

        return response()->json([
            'message' => 'Remove question success'
        ]);
    }
}
```

File: backend/app/Http/Controllers/Api/v1/ResponseController.php
```php
<?php

namespace App\Http\Controllers\Api\v1;

use App\Http\Controllers\Controller;
use App\Models\Answer;
use App\Models\Form;
use App\Models\Response;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ResponseController extends Controller
{
    public function store(Request $request, string $slug)
    {
        $form = Form::with(['questions', 'allowedDomains'])
            ->where('slug', $slug)
            ->first();

        if (!$form) {
            return response()->json([
                'message' => 'Form not found'
            ], 404);
        }

        $domains = $form->allowedDomains->pluck('domain')->toArray();
        if (!empty($domains) && $form->creator_id !== $request->user()->id) {
            $userDomain = explode('@', $request->user()->email)[1] ?? '';

            if (!in_array($userDomain, $domains, true)) {
                return response()->json([
                    'message' => 'Forbidden access'
                ], 403);
            }
        }

        if ($form->limit_one_response) {
            $alreadySubmitted = Response::where('form_id', $form->id)
                ->where('user_id', $request->user()->id)
                ->exists();

            if ($alreadySubmitted) {
                return response()->json([
                    'message' => 'You can not submit form twice'
                ], 400);
            }
        }

        $validator = Validator::make($request->all(), [
            'answers' => 'required|array',
            'answers.*.question_id' => 'required|integer',
            'answers.*.value' => 'nullable',
        ]);

        $validator->after(function ($validator) use ($form, $request) {
            $answers = collect($request->input('answers', []))
                ->keyBy('question_id');
            $questionIds = $form->questions->pluck('id')->all();

            foreach ($answers as $questionId => $answer) {
                if (!in_array((int) $questionId, $questionIds, true)) {
                    $validator->errors()->add('answers', 'Invalid question id.');
                    return;
                }
            }

            foreach ($form->questions as $question) {
                if (!$question->is_required) {
                    continue;
                }

                $answer = $answers->get($question->id);
                $value = is_array($answer) ? ($answer['value'] ?? null) : null;

                if ($answer === null || $value === null || $value === '') {
                    $validator->errors()->add('answers', 'The answers field is required.');
                    break;
                }
            }
        });

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Invalid field',
                'errors' => $validator->errors(),
            ], 422);
        }

        $response = Response::create([
            'form_id' => $form->id,
            'user_id' => $request->user()->id,
            'date' => now(),
        ]);

        foreach ($request->input('answers', []) as $answer) {
            $questionId = $answer['question_id'] ?? null;
            $value = $answer['value'] ?? null;

            if (!$questionId) {
                continue;
            }

            if (is_array($value)) {
                $value = implode(',', $value);
            }

            Answer::create([
                'response_id' => $response->id,
                'question_id' => $questionId,
                'value' => $value,
            ]);
        }

        return response()->json([
            'message' => 'Submit response success'
        ], 201);
    }

    public function index(Request $request, string $slug)
    {
        $form = Form::where('slug', $slug)->first();

        if (!$form) {
            return response()->json([
                'message' => 'Form not found'
            ], 404);
        }

        if ($form->creator_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Forbidden access'
            ], 403);
        }

        $responses = Response::with(['user', 'answers.question'])
            ->where('form_id', $form->id)
            ->get();

        return response()->json([
            'message' => 'Get responses success',
            'responses' => $responses,
        ]);
    }
}
```

### Backend: Models

File: backend/app/Models/Form.php
```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Form extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'description',
        'limit_one_response',
        'creator_id'
    ];
    public function questions()
    {
        return $this->hasMany(Question::class);
    }
    public function allowedDomains()
    {
        return $this->hasMany(AllowedDomain::class);
    }
    public function responses()
    {
        return $this->hasMany(Response::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'creator_id');
    }
}
```

File: backend/app/Models/Question.php
```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Question extends Model
{
    protected $fillable = ['form_id', 'name', 'choice_type', 'choices', 'is_required'];

    public function form()
    {
        return $this->belongsTo(Form::class);
    }

    public function answers()
    {
        return $this->hasMany(Answer::class);
    }
}
```

File: backend/app/Models/Response.php
```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Response extends Model
{
    protected $fillable = [
        'form_id',
        'user_id',
        'date'
    ];

    public function answers()
    {
        return $this->hasMany(Answer::class);
    }

    public function form()
    {
        return $this->belongsTo(Form::class);
    }
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
```

File: backend/app/Models/Answer.php
```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Answer extends Model
{
    protected $fillable = [
        'response_id',
        'question_id',
        'value'
    ];

    public function response()
    {
        return $this->belongsTo(Response::class);
    }

    public function question()
    {
        return $this->belongsTo(Question::class);
    }
}
```

File: backend/app/Models/AllowedDomain.php
```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AllowedDomain extends Model
{
    protected $fillable = [
        'form_id',
        'domain'
    ];
}
```

File: backend/app/Models/User.php
```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasFactory, Notifiable, HasApiTokens;

    protected $fillable = [
        'email',
        'password'
    ];

    protected $hidden = [
        'password',
        'remember_token'
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }
}
```

### Backend: Routes

File: backend/routes/api.php
```php
<?php

use App\Http\Controllers\Api\v1\AuthController;
use App\Http\Controllers\Api\v1\FormController;
use App\Http\Controllers\Api\v1\QuestionController;
use App\Http\Controllers\Api\v1\ResponseController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
   Route::post('/auth/login', [AuthController::class, 'login']);
   Route::middleware('auth:sanctum')->group(function () {
      Route::post('/auth/logout', [AuthController::class, 'logout']);

      Route::post('/forms', [FormController::class, 'store']);
      Route::get('/forms', [FormController::class, 'index']);
      Route::get('/forms/{slug}', [FormController::class, 'show']);

      Route::post('/forms/{slug}/questions', [QuestionController::class, 'store']);
      Route::delete('/forms/{slug}/questions/{id}', [QuestionController::class, 'destroy']);

      Route::post('/forms/{slug}/responses', [ResponseController::class, 'store']);
      Route::get('/forms/{slug}/responses', [ResponseController::class, 'index']);


   });
});
```

### Backend: Migrations (yang ada di repo)

File: backend/database/migrations/0001_01_01_000000_create_users_table.php
```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->rememberToken();
            $table->timestamps();
        });

        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('users');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('sessions');
    }
};
```

File: backend/database/migrations/0001_01_01_000001_create_cache_table.php
```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('cache', function (Blueprint $table) {
            $table->string('key')->primary();
            $table->mediumText('value');
            $table->bigInteger('expiration')->index();
        });

        Schema::create('cache_locks', function (Blueprint $table) {
            $table->string('key')->primary();
            $table->string('owner');
            $table->bigInteger('expiration')->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cache');
        Schema::dropIfExists('cache_locks');
    }
};
```

File: backend/database/migrations/0001_01_01_000002_create_jobs_table.php
```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('jobs', function (Blueprint $table) {
            $table->id();
            $table->string('queue')->index();
            $table->longText('payload');
            $table->unsignedSmallInteger('attempts');
            $table->unsignedInteger('reserved_at')->nullable();
            $table->unsignedInteger('available_at');
            $table->unsignedInteger('created_at');
        });

        Schema::create('job_batches', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('name');
            $table->integer('total_jobs');
            $table->integer('pending_jobs');
            $table->integer('failed_jobs');
            $table->longText('failed_job_ids');
            $table->mediumText('options')->nullable();
            $table->integer('cancelled_at')->nullable();
            $table->integer('created_at');
            $table->integer('finished_at')->nullable();
        });

        Schema::create('failed_jobs', function (Blueprint $table) {
            $table->id();
            $table->string('uuid')->unique();
            $table->text('connection');
            $table->text('queue');
            $table->longText('payload');
            $table->longText('exception');
            $table->timestamp('failed_at')->useCurrent();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('jobs');
        Schema::dropIfExists('job_batches');
        Schema::dropIfExists('failed_jobs');
    }
};
```

File: backend/database/migrations/2026_05_11_102927_create_personal_access_tokens_table.php
```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('personal_access_tokens', function (Blueprint $table) {
            $table->id();
            $table->morphs('tokenable');
            $table->text('name');
            $table->string('token', 64)->unique();
            $table->text('abilities')->nullable();
            $table->timestamp('last_used_at')->nullable();
            $table->timestamp('expires_at')->nullable()->index();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('personal_access_tokens');
    }
};
```

File: backend/database/migrations/2026_05_11_110000_add_expires_at_to_personal_access_tokens_table.php
```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (Schema::hasTable('personal_access_tokens') && !Schema::hasColumn('personal_access_tokens', 'expires_at')) {
            Schema::table('personal_access_tokens', function (Blueprint $table) {
                $table->timestamp('expires_at')->nullable()->index()->after('last_used_at');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasColumn('personal_access_tokens', 'expires_at')) {
            Schema::table('personal_access_tokens', function (Blueprint $table) {
                $table->dropColumn('expires_at');
            });
        }
    }
};
```

### Frontend: Types

File: frontend/src/types/auth.ts
```ts
export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  user: {
    id: number;
    name: string;
    email: string;
    accessToken: string;
  };
}

export interface LogoutResponse {
  message: string;
}
```

File: frontend/src/types/forms.ts
```ts
export type QuestionType =
	| "short answer"
	| "paragraph"
	| "date"
	| "multiple choice"
	| "dropdown"
	| "checkboxes";

export interface Question {
	id: number;
	form_id: number;
	name: string;
	choice_type: QuestionType;
	choices: string | null;
	is_required: boolean;
}

export interface FormSummary {
	id: number;
	name: string;
	slug: string;
	description: string | null;
	limit_one_response: boolean;
	creator_id: number;
}

export interface FormDetail extends FormSummary {
	allowed_domains: string[];
	questions: Question[];
}

export interface FormResponseAnswer {
	id: number;
	question_id: number;
	value: string | null;
	question?: Question;
}

export interface FormResponse {
	id: number;
	form_id: number;
	user_id: number;
	date: string | null;
	user?: {
		id: number;
		name: string;
		email: string;
	};
	answers?: FormResponseAnswer[];
}

export interface CreateFormPayload {
	name: string;
	slug: string;
	description?: string;
	allowed_domains?: string[];
	limit_one_response?: boolean;
}

export interface CreateQuestionPayload {
	name: string;
	choice_type: QuestionType;
	choices?: string[];
	is_required?: boolean;
}

export interface SubmitResponsePayload {
	answers: Array<{
		question_id: number;
		value: string | string[];
	}>;
}
```

### Frontend: API Client & Services

File: frontend/src/api/axios.ts
```ts
import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
```

File: frontend/src/api/services/auth.service.ts
```ts
import api from "../axios";
import type {
  LoginPayload,
  LoginResponse,
  LogoutResponse,
} from "../../types/auth";

export const loginService = async (
  payload: LoginPayload,
): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>("/v1/auth/login", payload);
  return response.data;
};

export const logoutService = async (): Promise<LogoutResponse> => {
  const response = await api.post<LogoutResponse>("/v1/auth/logout");
  return response.data;
};
```

File: frontend/src/api/services/forms.service.ts
```ts
import api from "../axios";
import type {
  CreateFormPayload,
  CreateQuestionPayload,
  FormDetail,
  FormResponse,
  FormSummary,
  Question,
  SubmitResponsePayload,
} from "../../types/forms";

export const getFormsService = async (): Promise<{
  message: string;
  forms: FormSummary[];
}> => {
  const response = await api.get("/v1/forms");
  return response.data;
};

export const createFormService = async (
  payload: CreateFormPayload,
): Promise<{
  message: string;
  form: FormSummary;
}> => {
  const response = await api.post("/v1/forms", payload);
  return response.data;
};

export const getFormDetailService = async (
  slug: string,
): Promise<{
  message: string;
  form: FormDetail;
}> => {
  const response = await api.get(`/v1/forms/${slug}`);
  return response.data;
};

export const addQuestionService = async (
  slug: string,
  payload: CreateQuestionPayload,
): Promise<{
  message: string;
  question: Question;
}> => {
  const response = await api.post(`/v1/forms/${slug}/questions`, payload);
  return response.data;
};

export const deleteQuestionService = async (
  slug: string,
  questionId: number,
): Promise<{ message: string }> => {
  const response = await api.delete(`/v1/forms/${slug}/questions/${questionId}`);
  return response.data;
};

export const submitResponseService = async (
  slug: string,
  payload: SubmitResponsePayload,
): Promise<{ message: string }> => {
  const response = await api.post(`/v1/forms/${slug}/responses`, payload);
  return response.data;
};

export const getResponsesService = async (
  slug: string,
): Promise<{
  message: string;
  responses: FormResponse[];
}> => {
  const response = await api.get(`/v1/forms/${slug}/responses`);
  return response.data;
};
```

### Frontend: Hooks

File: frontend/src/hooks/useAuth.ts
```ts
export const getAuthToken = (): string | null => {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem("token");
};

export const getAuthUser = (): { name: string; email: string } | null => {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = localStorage.getItem("user");
  if (!raw) return null;

  try {
    return JSON.parse(raw) as { name: string; email: string };
  } catch {
    return null;
  }
};

export const isAuthenticated = (): boolean => {
  return Boolean(getAuthToken());
};

export const setAuthToken = (token: string): void => {
  if (typeof window === "undefined") return;
  localStorage.setItem("token", token);
};

export const setAuthUser = (user: { name: string; email: string }): void => {
  if (typeof window === "undefined") return;
  localStorage.setItem("user", JSON.stringify(user));
};

export const clearAuthToken = (): void => {
  if (typeof window === "undefined") return;
  localStorage.removeItem("token");
};

export const clearAuthUser = (): void => {
  if (typeof window === "undefined") return;
  localStorage.removeItem("user");
};
```

File: frontend/src/hooks/useLogin.ts
```ts
import { useState } from "react";
import { loginService } from "../api/services/auth.service";
import toast from "react-hot-toast";
import { setAuthToken, setAuthUser } from "./useAuth";

export const useLogin = () => {
  const [loading, setLoading] = useState(false);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const response = await loginService({ email, password });
      setAuthToken(response.user.accessToken);
      setAuthUser({ name: response.user.name, email: response.user.email });
      toast.success(response.message);
      return response;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Login gagal");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    login,
    loading,
  };
};
```

### Frontend: Components

File: frontend/src/component/TagInput.tsx
```tsx
import { useState, type KeyboardEvent } from "react";

interface TagInputProps {
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  label?: string;
}

export default function TagInput({
  value,
  onChange,
  placeholder,
  label,
}: TagInputProps) {
  const [input, setInput] = useState("");

  const addTag = (tag: string) => {
    const trimmed = tag.trim();
    if (!trimmed) return;
    if (value.includes(trimmed)) return;
    onChange([...value, trimmed]);
  };

  const removeTag = (tag: string) => {
    onChange(value.filter((item) => item !== tag));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addTag(input.replace(/,$/, ""));
      setInput("");
    }

    if (event.key === "Backspace" && !input && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div className="flex flex-col gap-2">
      {label ? (
        <label className="text-[13px] font-semibold text-[var(--text-muted)]">
          {label}
        </label>
      ) : null}
      <div className="flex flex-wrap items-center gap-2 rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-3 py-2">
        {value.map((tag) => (
          <span
            key={tag}
            className="flex items-center gap-1 rounded-md border border-[var(--accent-dim)] bg-[var(--accent-dim)] px-2 py-1 text-[11px] font-semibold text-[var(--accent-light)]"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="text-[var(--accent-light)]/80 hover:text-[var(--text)]"
              aria-label={`Remove ${tag}`}
            >
              ×
            </button>
          </span>
        ))}
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="min-w-[120px] flex-1 bg-transparent text-sm text-[var(--text)] outline-none placeholder:text-[var(--text-dim)]"
        />
      </div>
      <p className="text-[11px] text-[var(--text-dim)]">
        Press Enter or comma to add.
      </p>
    </div>
  );
}
```

File: frontend/src/component/Toggle.tsx
```tsx
interface ToggleProps {
  checked: boolean;
  onChange: (value: boolean) => void;
  label?: string;
}

export default function Toggle({ checked, onChange, label }: ToggleProps) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex items-center gap-3 text-left"
      aria-pressed={checked}
    >
      <span className="text-[13px] font-semibold text-[var(--text-muted)]">
        {label}
      </span>
      <span
        className={`relative h-6 w-11 rounded-full border border-[var(--border)] transition-colors duration-200 ${
          checked ? "bg-[var(--accent)]" : "bg-[var(--border)]"
        }`}
      >
        <span
          className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-white transition-all duration-200 ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </span>
    </button>
  );
}
```

File: frontend/src/component/ProtectedLayout.tsx
```tsx
import { Navigate, Outlet } from "react-router-dom";
import { isAuthenticated } from "../hooks/useAuth";
import Navbar from "./Navbar";

export default function ProtectedLayout() {
  if (!isAuthenticated()) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen text-[var(--text)]">
      <Navbar />
      <main className="px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
}
```

File: frontend/src/component/Navbar.tsx
```tsx
import { useNavigate } from "react-router-dom";
import { logoutService } from "../api/services/auth.service";
import {
  clearAuthToken,
  clearAuthUser,
  getAuthUser,
} from "../hooks/useAuth";
import toast from "react-hot-toast";

export default function Navbar() {
  const navigate = useNavigate();
  const user = getAuthUser();

  const handleLogout = async () => {
    try {
      await logoutService();
      toast.success("Logout success");
    } catch {
      toast.error("Logout gagal");
    } finally {
      clearAuthToken();
      clearAuthUser();
      navigate("/");
    }
  };

  return (
    <nav className="sticky top-0 z-50 flex h-[60px] items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-8">
      <button
        type="button"
        onClick={() => navigate("/dashboard")}
        className="flex items-center gap-3"
      >
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-[var(--accent)] to-[#9D6FFF] text-sm font-bold text-white">
          F
        </span>
        <span className="text-lg font-extrabold text-[var(--accent)]">
          Formify
        </span>
      </button>

      <div className="flex items-center gap-4">
        {user ? (
          <span className="rounded-lg border border-[var(--accent-dim)] bg-[var(--accent-dim)] px-3 py-1 text-sm font-semibold text-[var(--accent-light)]">
            {user.name}
          </span>
        ) : null}
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-lg border border-[#FF5F6D66] px-3 py-1 text-sm font-semibold text-[#FF5F6D] transition hover:bg-[#FF5F6D1A]"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
```

File: frontend/src/component/backgroundLayer.tsx
```tsx
export default function FormifyBackground({ children }) {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#0F0F13]">
      {/* Blobs */}
      <div className="pointer-events-none absolute inset-0 z-0">
        {/* Top-left purple blob */}
        <div
          className="absolute -top-32 -left-32 h-[500px] w-[500px] rounded-full opacity-30 blur-[120px]"
          style={{ background: "#7B61FF" }}
        />

        {/* Top-right indigo blob */}
        <div
          className="absolute -top-20 right-0 h-[400px] w-[400px] rounded-full opacity-20 blur-[100px]"
          style={{ background: "#4F46E5" }}
        />

        {/* Bottom-left teal blob */}
        <div
          className="absolute bottom-0 -left-20 h-[350px] w-[350px] rounded-full opacity-20 blur-[100px]"
          style={{ background: "#22D3A5" }}
        />

        {/* Center subtle pink blob */}
        <div
          className="absolute top-1/2 left-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-10 blur-[120px]"
          style={{ background: "#B06CFE" }}
        />

        {/* Bottom-right danger blob */}
        <div
          className="absolute -bottom-20 -right-20 h-[300px] w-[300px] rounded-full opacity-15 blur-[90px]"
          style={{ background: "#FF5F6D" }}
        />
      </div>

      {/* Noise texture overlay */}
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize: "128px 128px",
        }}
      />

      {/* Subtle grid lines */}
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.04]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(123,97,255,0.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(123,97,255,0.5) 1px, transparent 1px)
          `,
          backgroundSize: "48px 48px",
        }}
      />

      {/* Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
```

### Frontend: Pages

File: frontend/src/pages/Login.tsx
```tsx
import { useState, type FormEvent, type MouseEvent } from "react";
import { useLogin } from "../hooks/useLogin";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const { login, loading } = useLogin();
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const togglePassword = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setShowPassword((prev) => !prev);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await login(form.email, form.password);
      navigate("/dashboard");
    } catch {
      // handled in hook
    }
  };

  return (
    <div className="min-h-screen w-full px-6 py-12">
      <div className="mx-auto flex w-full max-w-md flex-col gap-6 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-8 shadow-[0_20px_60px_rgba(15,15,19,0.45)]">
        <div className="flex flex-col gap-2 text-center">
          <span className="text-2xl font-extrabold text-[var(--text)]">
            Formify
          </span>
          <p className="text-sm text-[var(--text-muted)]">
            Log-in with your account
          </p>
        </div>

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-2 text-[13px] font-semibold text-[var(--text-muted)]">
            Email
            <input
              type="email"
              placeholder="user@email.com"
              value={form.email}
              onChange={(event) =>
                setForm({ ...form, email: event.target.value })
              }
              className="rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              required
            />
          </label>

          <label className="flex flex-col gap-2 text-[13px] font-semibold text-[var(--text-muted)]">
            Password
            <div className="flex items-center gap-2 rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-4 py-2">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="********"
                value={form.password}
                onChange={(event) =>
                  setForm({ ...form, password: event.target.value })
                }
                className="w-full bg-transparent text-sm text-[var(--text)] outline-none"
                required
              />
              <button
                type="button"
                onClick={togglePassword}
                className="text-[var(--text-muted)] hover:text-[var(--text)]"
                aria-label="Toggle password"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </label>

          <button
            type="submit"
            className="rounded-[10px] bg-gradient-to-br from-[var(--accent)] to-[#9D6FFF] px-4 py-2 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(123,97,255,0.3)] transition hover:translate-y-[-1px]"
            disabled={loading}
          >
            {loading ? "Loading..." : "Login"}
          </button>
        </form>

        <p className="text-center text-xs text-[var(--text-dim)]">
          Use provided accounts in the project context.
        </p>
      </div>
    </div>
  );
}
```

File: frontend/src/pages/Dashboard.tsx
```tsx
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { getFormsService } from "../api/services/forms.service";
import type { FormSummary } from "../types/forms";
import { clearAuthToken, clearAuthUser } from "../hooks/useAuth";

export default function Dashboard() {
  const [forms, setForms] = useState<FormSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchForms = async () => {
      try {
        const response = await getFormsService();
        setForms(response.forms || []);
      } catch (error: any) {
        if (error?.response?.status === 401) {
          clearAuthToken();
          clearAuthUser();
          navigate("/");
          return;
        }
        toast.error("Gagal memuat forms");
      } finally {
        setLoading(false);
      }
    };

    fetchForms();
  }, [navigate]);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-extrabold text-[var(--text)]">
            Your Forms
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Manage forms you have created.
          </p>
        </div>
        <Link
          to="/forms/create"
          className="rounded-[10px] bg-gradient-to-br from-[var(--accent)] to-[#9D6FFF] px-4 py-2 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(123,97,255,0.3)]"
        >
          Create Form
        </Link>
      </header>

      {loading ? (
        <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6 text-sm text-[var(--text-muted)]">
          Loading forms...
        </div>
      ) : forms.length === 0 ? (
        <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6 text-sm text-[var(--text-muted)]">
          No forms yet. Create your first form.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {forms.map((form) => (
            <Link
              to={`/forms/${form.slug}`}
              key={form.id}
              className="group flex flex-col gap-3 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:-translate-y-1 hover:border-[var(--accent)]"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-bold text-[var(--text)]">
                  {form.name}
                </h3>
                {form.limit_one_response ? (
                  <span className="rounded-md border border-[var(--success)]/40 bg-[var(--success)]/10 px-2 py-1 text-[11px] font-semibold text-[var(--success)]">
                    Limit 1
                  </span>
                ) : null}
              </div>
              <p className="text-sm text-[var(--text-muted)]">
                {form.description || "No description provided."}
              </p>
              <span className="text-xs font-semibold text-[var(--text-dim)]">
                slug: <span className="font-mono">{form.slug}</span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
```

File: frontend/src/pages/CreateForm.tsx
```tsx
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import TagInput from "../component/TagInput";
import Toggle from "../component/Toggle";
import { createFormService } from "../api/services/forms.service";

export default function CreateForm() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [domains, setDomains] = useState<string[]>([]);
  const [limitOne, setLimitOne] = useState(false);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await createFormService({
        name: form.name,
        slug: form.slug,
        description: form.description || undefined,
        allowed_domains: domains,
        limit_one_response: limitOne,
      });
      toast.success(response.message);
      navigate(`/forms/${response.form.slug}`);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Create form gagal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <header>
        <h1 className="text-[22px] font-extrabold text-[var(--text)]">
          Create Form
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          Build a new form and share it with your audience.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-6 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6"
      >
        <label className="flex flex-col gap-2 text-[13px] font-semibold text-[var(--text-muted)]">
          Form Name *
          <input
            value={form.name}
            onChange={(event) =>
              setForm({ ...form, name: event.target.value })
            }
            className="rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
            placeholder="Stacks of Web Tech Members"
            required
          />
        </label>

        <label className="flex flex-col gap-2 text-[13px] font-semibold text-[var(--text-muted)]">
          Slug *
          <input
            value={form.slug}
            onChange={(event) =>
              setForm({ ...form, slug: event.target.value })
            }
            className="rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
            placeholder="member-stacks"
            required
          />
          <span className="text-[11px] font-normal text-[var(--text-dim)]">
            Use alphanumeric, dash, or dot.
          </span>
        </label>

        <label className="flex flex-col gap-2 text-[13px] font-semibold text-[var(--text-muted)]">
          Description
          <textarea
            value={form.description}
            onChange={(event) =>
              setForm({ ...form, description: event.target.value })
            }
            className="min-h-[100px] rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
            placeholder="To collect all of favorite stacks"
          />
        </label>

        <TagInput
          label="Allowed Domains"
          value={domains}
          onChange={setDomains}
          placeholder="webtech.id"
        />

        <Toggle
          label="Limit one response"
          checked={limitOne}
          onChange={setLimitOne}
        />

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--text)]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-[10px] bg-gradient-to-br from-[var(--accent)] to-[#9D6FFF] px-4 py-2 text-sm font-semibold text-white"
            disabled={loading}
          >
            {loading ? "Saving..." : "Create Form"}
          </button>
        </div>
      </form>
    </div>
  );
}
```

File: frontend/src/pages/FormDetail.tsx
```tsx
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import TagInput from "../component/TagInput";
import Toggle from "../component/Toggle";
import {
  addQuestionService,
  deleteQuestionService,
  getFormDetailService,
  getResponsesService,
} from "../api/services/forms.service";
import type { FormDetail, FormResponse, QuestionType } from "../types/forms";

const questionTypes: QuestionType[] = [
  "short answer",
  "paragraph",
  "date",
  "multiple choice",
  "dropdown",
  "checkboxes",
];

export default function FormDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState<FormDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"questions" | "responses">(
    "questions",
  );
  const [responses, setResponses] = useState<FormResponse[]>([]);
  const [questionForm, setQuestionForm] = useState({
    name: "",
    choice_type: "short answer" as QuestionType,
    is_required: false,
  });
  const [choices, setChoices] = useState<string[]>([]);
  const [savingQuestion, setSavingQuestion] = useState(false);

  const showChoices = useMemo(
    () =>
      ["multiple choice", "dropdown", "checkboxes"].includes(
        questionForm.choice_type,
      ),
    [questionForm.choice_type],
  );

  const fetchForm = async () => {
    if (!slug) return;
    setLoading(true);
    try {
      const response = await getFormDetailService(slug);
      setForm(response.form);
    } catch (error: any) {
      if (error?.response?.status === 403) {
        navigate("/forbidden");
        return;
      }
      toast.error(error?.response?.data?.message || "Gagal memuat form");
    } finally {
      setLoading(false);
    }
  };

  const fetchResponses = async () => {
    if (!slug) return;
    try {
      const response = await getResponsesService(slug);
      setResponses(response.responses || []);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Gagal memuat responses");
    }
  };

  useEffect(() => {
    fetchForm();
  }, [slug]);

  useEffect(() => {
    if (activeTab === "responses") {
      fetchResponses();
    }
  }, [activeTab, slug]);

  const handleCopyLink = async () => {
    if (!form) return;
    const url = `${window.location.origin}/forms/${form.slug}/submit`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch {
      toast.error("Failed to copy link");
    }
  };

  const handleAddQuestion = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!slug) return;
    setSavingQuestion(true);
    try {
      await addQuestionService(slug, {
        name: questionForm.name,
        choice_type: questionForm.choice_type,
        choices: showChoices ? choices : undefined,
        is_required: questionForm.is_required,
      });
      toast.success("Add question success");
      setQuestionForm({
        name: "",
        choice_type: "short answer",
        is_required: false,
      });
      setChoices([]);
      await fetchForm();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Gagal menambah pertanyaan");
    } finally {
      setSavingQuestion(false);
    }
  };

  const handleDeleteQuestion = async (questionId: number) => {
    if (!slug) return;
    try {
      await deleteQuestionService(slug, questionId);
      toast.success("Remove question success");
      await fetchForm();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Gagal hapus pertanyaan");
    }
  };

  if (loading) {
    return (
      <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6 text-sm text-[var(--text-muted)]">
        Loading form detail...
      </div>
    );
  }

  if (!form) {
    return (
      <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6 text-sm text-[var(--text-muted)]">
        Form not found.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-[22px] font-extrabold text-[var(--text)]">
              {form.name}
            </h1>
            <p className="text-sm text-[var(--text-muted)]">
              {form.description || "No description provided."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {form.limit_one_response ? (
              <span className="rounded-md border border-[var(--success)]/40 bg-[var(--success)]/10 px-2 py-1 text-[11px] font-semibold text-[var(--success)]">
                Limit 1
              </span>
            ) : null}
            {form.allowed_domains.length ? (
              <span className="rounded-md border border-[var(--accent-dim)] bg-[var(--accent-dim)] px-2 py-1 text-[11px] font-semibold text-[var(--accent-light)]">
                Restricted
              </span>
            ) : (
              <span className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-[11px] font-semibold text-[var(--text-muted)]">
                Public
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2 text-sm">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-xs font-semibold text-[var(--text-muted)]">
              slug: <span className="font-mono text-[var(--text)]">{form.slug}</span>
            </span>
            <Link
              to={`/forms/${form.slug}/submit`}
              className="text-sm font-semibold text-[var(--accent-light)] hover:text-[var(--text)]"
            >
              Open submit page
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs text-[var(--text-dim)]">
              Shareable link
            </span>
            <button
              type="button"
              onClick={handleCopyLink}
              className="rounded-[8px] border border-[var(--border)] px-3 py-1 text-xs font-semibold text-[var(--text)]"
            >
              Copy link
            </button>
          </div>
        </div>
      </header>

      <div className="flex gap-6 border-b border-[var(--border)] text-sm">
        {(["questions", "responses"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`pb-3 text-sm font-semibold transition ${
              activeTab === tab
                ? "border-b-2 border-[var(--accent)] text-[var(--accent)]"
                : "text-[var(--text-muted)]"
            }`}
          >
            {tab === "questions" ? "Questions" : "Responses"}
          </button>
        ))}
      </div>

      {activeTab === "questions" ? (
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <section className="flex flex-col gap-4 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6">
            <h2 className="text-lg font-bold text-[var(--text)]">
              Existing Questions
            </h2>
            {form.questions.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">
                No questions yet.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {form.questions.map((question) => (
                  <div
                    key={question.id}
                    className="flex items-start justify-between gap-4 rounded-[12px] border border-[var(--border)] bg-[var(--bg)] px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[var(--text)]">
                        {question.name}
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {question.choice_type}
                        {question.is_required ? " • required" : ""}
                      </p>
                      {question.choices ? (
                        <p className="text-xs text-[var(--text-dim)]">
                          Choices: {question.choices}
                        </p>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteQuestion(question.id)}
                      className="h-8 w-8 rounded-[8px] border border-[var(--border)] text-sm text-[var(--danger)] hover:bg-[#FF5F6D1A]"
                      aria-label="Delete question"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="flex flex-col gap-4 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6">
            <h2 className="text-lg font-bold text-[var(--text)]">
              Add Question
            </h2>
            <form onSubmit={handleAddQuestion} className="flex flex-col gap-4">
              <label className="flex flex-col gap-2 text-[13px] font-semibold text-[var(--text-muted)]">
                Question Name
                <input
                  value={questionForm.name}
                  onChange={(event) =>
                    setQuestionForm({
                      ...questionForm,
                      name: event.target.value,
                    })
                  }
                  className="rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                  placeholder="Most Favorite JS Framework"
                  required
                />
              </label>

              <label className="flex flex-col gap-2 text-[13px] font-semibold text-[var(--text-muted)]">
                Question Type
                <select
                  value={questionForm.choice_type}
                  onChange={(event) =>
                    setQuestionForm({
                      ...questionForm,
                      choice_type: event.target.value as QuestionType,
                    })
                  }
                  className="rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                >
                  {questionTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </label>

              {showChoices ? (
                <TagInput
                  label="Choices"
                  value={choices}
                  onChange={setChoices}
                  placeholder="React JS"
                />
              ) : null}

              <Toggle
                label="Required"
                checked={questionForm.is_required}
                onChange={(value) =>
                  setQuestionForm({ ...questionForm, is_required: value })
                }
              />

              <button
                type="submit"
                className="rounded-[10px] bg-gradient-to-br from-[var(--accent)] to-[#9D6FFF] px-4 py-2 text-sm font-semibold text-white"
                disabled={savingQuestion}
              >
                {savingQuestion ? "Saving..." : "Add Question"}
              </button>
            </form>
          </section>
        </div>
      ) : (
        <section className="flex flex-col gap-4 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[var(--text)]">Responses</h2>
            <span className="text-sm text-[var(--text-muted)]">
              Total: {responses.length}
            </span>
          </div>

          {responses.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">
              No responses yet.
            </p>
          ) : (
            <div className="overflow-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-[13px] text-[var(--text-muted)]">
                  <tr>
                    <th className="pb-3">User</th>
                    <th className="pb-3">Email</th>
                    <th className="pb-3">Answers</th>
                    <th className="pb-3">Date</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--text)]">
                  {responses.map((responseItem) => (
                    <tr
                      key={responseItem.id}
                      className="border-t border-[var(--border)]"
                    >
                      <td className="py-3">
                        {responseItem.user?.name || "-"}
                      </td>
                      <td className="py-3">
                        {responseItem.user?.email || "-"}
                      </td>
                      <td className="py-3 text-[var(--text-muted)]">
                        {responseItem.answers?.length || 0}
                      </td>
                      <td className="py-3 text-[var(--text-dim)]">
                        {responseItem.date || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
```

File: frontend/src/pages/FormSubmit.tsx
```tsx
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { getFormDetailService, submitResponseService } from "../api/services/forms.service";
import { getAuthUser } from "../hooks/useAuth";
import type { FormDetail, Question } from "../types/forms";

export default function FormSubmit() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const user = getAuthUser();
  const [form, setForm] = useState<FormDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string | string[]>>({});

  useEffect(() => {
    const fetchForm = async () => {
      if (!slug) return;
      try {
        const response = await getFormDetailService(slug);
        setForm(response.form);
      } catch (error: any) {
        if (error?.response?.status === 403) {
          navigate("/forbidden");
          return;
        }
        toast.error(error?.response?.data?.message || "Gagal memuat form");
      } finally {
        setLoading(false);
      }
    };

    fetchForm();
  }, [navigate, slug]);

  const requiredMissing = useMemo(() => {
    if (!form) return true;
    return form.questions.some((question) => {
      if (!question.is_required) return false;
      const value = answers[question.id];
      if (Array.isArray(value)) {
        return value.length === 0;
      }
      return !value;
    });
  }, [answers, form]);

  const handleChange = (
    question: Question,
    value: string | string[],
  ) => {
    setAnswers((prev) => ({ ...prev, [question.id]: value }));
  };

  const handleCheckboxToggle = (question: Question, option: string) => {
    const current = answers[question.id];
    const list = Array.isArray(current) ? current : [];
    if (list.includes(option)) {
      handleChange(
        question,
        list.filter((item) => item !== option),
      );
    } else {
      handleChange(question, [...list, option]);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!slug || !form) return;
    setSubmitting(true);
    try {
      await submitResponseService(slug, {
        answers: form.questions.map((question) => ({
          question_id: question.id,
          value: answers[question.id] ?? "",
        })),
      });
      toast.success("Submit response success");
      navigate("/dashboard");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Submit gagal");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6 text-sm text-[var(--text-muted)]">
        Loading form...
      </div>
    );
  }

  if (!form) {
    return (
      <div className="mx-auto max-w-3xl rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6 text-sm text-[var(--text-muted)]">
        Form not found.
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <header className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6">
        <h1 className="text-[22px] font-extrabold text-[var(--text)]">
          {form.name}
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          {form.description || "No description provided."}
        </p>
        <p className="mt-3 text-xs text-[var(--text-dim)]">
          Logged in as: {user?.email || "-"}
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-5 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6"
      >
        {form.questions.map((question) => {
          const options = question.choices
            ? question.choices.split(",")
            : [];
          const value = answers[question.id] ?? "";

          return (
            <div key={question.id} className="flex flex-col gap-2">
              <label className="text-[13px] font-semibold text-[var(--text-muted)]">
                {question.name}
                {question.is_required ? (
                  <span className="ml-1 text-[var(--danger)]">*</span>
                ) : null}
              </label>

              {question.choice_type === "short answer" ? (
                <input
                  value={String(value)}
                  onChange={(event) =>
                    handleChange(question, event.target.value)
                  }
                  className="rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />
              ) : null}

              {question.choice_type === "paragraph" ? (
                <textarea
                  value={String(value)}
                  onChange={(event) =>
                    handleChange(question, event.target.value)
                  }
                  className="min-h-[120px] rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />
              ) : null}

              {question.choice_type === "date" ? (
                <input
                  type="date"
                  value={String(value)}
                  onChange={(event) =>
                    handleChange(question, event.target.value)
                  }
                  className="rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />
              ) : null}

              {question.choice_type === "multiple choice" ? (
                <div className="flex flex-col gap-2">
                  {options.map((option) => (
                    <label
                      key={option}
                      className="flex items-center gap-2 text-sm text-[var(--text)]"
                    >
                      <input
                        type="radio"
                        name={`q-${question.id}`}
                        checked={value === option}
                        onChange={() => handleChange(question, option)}
                      />
                      {option}
                    </label>
                  ))}
                </div>
              ) : null}

              {question.choice_type === "dropdown" ? (
                <select
                  value={String(value)}
                  onChange={(event) =>
                    handleChange(question, event.target.value)
                  }
                  className="rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                >
                  <option value="">Select</option>
                  {options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : null}

              {question.choice_type === "checkboxes" ? (
                <div className="flex flex-col gap-2">
                  {options.map((option) => (
                    <label
                      key={option}
                      className="flex items-center gap-2 text-sm text-[var(--text)]"
                    >
                      <input
                        type="checkbox"
                        checked={
                          Array.isArray(value) ? value.includes(option) : false
                        }
                        onChange={() => handleCheckboxToggle(question, option)}
                      />
                      {option}
                    </label>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}

        <button
          type="submit"
          className="rounded-[10px] bg-gradient-to-br from-[var(--accent)] to-[#9D6FFF] px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
          disabled={requiredMissing || submitting}
        >
          {submitting ? "Submitting..." : "Submit Response"}
        </button>
      </form>
    </div>
  );
}
```

File: frontend/src/pages/Forbidden.tsx
```tsx
import { Link } from "react-router-dom";

export default function Forbidden() {
  return (
    <div className="mx-auto flex max-w-lg flex-col gap-4 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
      <h1 className="text-[22px] font-extrabold text-[var(--text)]">
        Forbidden Access
      </h1>
      <p className="text-sm text-[var(--text-muted)]">
        You do not have permission to access this form.
      </p>
      <Link
        to="/dashboard"
        className="rounded-[10px] bg-gradient-to-br from-[var(--accent)] to-[#9D6FFF] px-4 py-2 text-sm font-semibold text-white"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}
```

File: frontend/src/pages/NotFound.tsx
```tsx
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col gap-4 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
      <h1 className="text-[22px] font-extrabold text-[var(--text)]">
        Page not found
      </h1>
      <p className="text-sm text-[var(--text-muted)]">
        The page you are looking for does not exist.
      </p>
      <Link
        to="/dashboard"
        className="rounded-[10px] bg-gradient-to-br from-[var(--accent)] to-[#9D6FFF] px-4 py-2 text-sm font-semibold text-white"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}
```

### Frontend: Routing & Entry

File: frontend/src/App.tsx
```tsx
import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import ProtectedLayout from "./component/ProtectedLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import CreateForm from "./pages/CreateForm";
import FormDetail from "./pages/FormDetail";
import FormSubmit from "./pages/FormSubmit";
import Forbidden from "./pages/Forbidden";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route element={<ProtectedLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/forms/create" element={<CreateForm />} />
          <Route path="/forms/:slug" element={<FormDetail />} />
          <Route path="/forms/:slug/submit" element={<FormSubmit />} />
          <Route path="/forbidden" element={<Forbidden />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
```

File: frontend/src/main.tsx
```tsx
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { BrowserRouter as Router } from "react-router-dom";
import FormifyBackground from "./component/backgroundLayer.tsx";

createRoot(document.getElementById("root")!).render(
  <Router>
    <FormifyBackground>
      <App />
    </FormifyBackground>
  </Router>,
);
```

### Frontend: CSS & Style Guide

File: frontend/src/index.css
```css
@import url("https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600;700;800&display=swap");
@import "tailwindcss";

:root {
	--bg: #0f0f13;
	--surface: #18181f;
	--surface-hover: #1e1e28;
	--border: #2a2a38;
	--accent: #7b61ff;
	--accent-light: #9d87ff;
	--accent-dim: #7b61ff22;
	--success: #22d3a5;
	--danger: #ff5f6d;
	--text: #e8e8f0;
	--text-muted: #8888aa;
	--text-dim: #55556a;
	--font-sans: "DM Sans", "Segoe UI", sans-serif;
	--font-mono: ui-monospace, SFMono-Regular, SFMono-Regular, Menlo, monospace;
}

body {
	font-family: var(--font-sans);
	background-color: var(--bg);
	color: var(--text);
}

* {
	scrollbar-width: thin;
	scrollbar-color: var(--border) transparent;
}
```

File: frontend/formify-style-guide.md
```md
# Formify — UI Style Guide

## Color Palette

| Token | Hex | Usage |
|---|---|---|
| `bg` | `#0F0F13` | Background utama app |
| `surface` | `#18181F` | Card, navbar, modal |
| `surfaceHover` | `#1E1E28` | State hover pada surface |
| `border` | `#2A2A38` | Border card, input, divider |
| `accent` | `#7B61FF` | Primary action, link, highlight |
| `accentLight` | `#9D87FF` | Teks di atas accent dim |
| `accentDim` | `#7B61FF22` | Background badge, tag chip |
| `success` | `#22D3A5` | Status sukses, tag "limit", user badge |
| `danger` | `#FF5F6D` | Error, required marker, tombol logout |
| `text` | `#E8E8F0` | Teks utama |
| `textMuted` | `#8888AA` | Label, deskripsi, placeholder |
| `textDim` | `#55556A` | Hint, teks tersier |

---

## Typography

### Font Family
```
Primary: 'DM Sans', 'Segoe UI', sans-serif
Monospace: monospace (untuk slug, link URL)
```

### Font Scale

| Role | Size | Weight | Color |
|---|---|---|---|
| Page Title | 22px | 800 | `text` |
| Section Title / Modal Title | 18–20px | 700–800 | `text` |
| Card Title | 15px | 700 | `text` |
| Body / Input | 14px | 400 | `text` |
| Label | 13px | 600 | `textMuted` |
| Caption / Tag / Badge | 11–12px | 600–700 | varies |

### Letter Spacing
- Judul besar: `-0.3px` sampai `-0.5px` (tight)
- Label uppercase: `+0.06em` (airy)

---

## Spacing & Layout

| Token | Value | Usage |
|---|---|---|
| Page padding | `32px` | Padding horizontal main content |
| Card padding | `20–22px` | Inner padding card |
| Modal padding | `30–32px` | Inner padding modal |
| Gap grid | `16px` | Gap antar card di grid |
| Gap komponen | `10–12px` | Gap antar elemen dalam satu baris |
| Border radius card | `14px` | Kartu utama |
| Border radius modal | `18px` | Modal/dialog |
| Border radius input | `10px` | Input, textarea, select |
| Border radius button | `8–10px` | Tombol |
| Border radius badge/tag | `4–6px` | Chip, badge kecil |
| Navbar height | `60px` | Fixed top navbar |

---

## Buttons

### Primary Button
```
Background : linear-gradient(135deg, #7B61FF, #9D6FFF)
Color      : #FFFFFF
Border     : none
Box Shadow : 0 4px 20px #7B61FF40
Padding    : 9px 20px
Font Weight: 600
Border Radius: 10px
```

### Secondary Button
```
Background : #18181F (surface)
Border     : 1px solid #2A2A38
Color      : #E8E8F0
Padding    : 9px 18px
Border Radius: 10px
```

### Danger Button (Logout)
```
Background : transparent
Border     : 1px solid #FF5F6D66
Color      : #FF5F6D
Padding    : 7px 14px
Border Radius: 8px
```

### Icon Button (Delete)
```
Size       : 32x32px
Background : transparent
Border     : 1px solid #2A2A38
Color      : #FF5F6D
Border Radius: 8px
```

---

## Inputs & Form Elements

### Text Input / Textarea / Select
```
Background   : #0F0F13 (bg)
Border       : 1.5px solid #2A2A38
Border Focus : 1.5px solid #7B61FF  ← saat fokus
Border Radius: 10px
Padding      : 10px 14px
Font Size    : 14px
Color        : #E8E8F0
```

### Tag Input (Allowed Domains)
```
Container: flex wrap, padding 8px 10px
Background: #0F0F13
Border    : 1.5px solid #2A2A38
Border Radius: 10px

Chip:
  Background : #7B61FF22
  Border     : 1px solid #7B61FF44
  Color      : #9D87FF
  Border Radius: 6px
  Padding    : 2px 8px
```

### Toggle Switch
```
Track ON  : #7B61FF
Track OFF : #2A2A38
Track size: 42x24px, border-radius 12px

Thumb: white, 18x18px, border-radius 50%
Transition: left 0.2s ease
```

---

## Cards

```
Background     : #18181F
Border         : 1px solid #2A2A38
Border (hover) : 1px solid #7B61FF88
Border Radius  : 14px
Padding        : 20px 22px
Transform hover: translateY(-2px)
Transition     : border-color 0.2s, transform 0.15s
```

---

## Navbar

```
Background  : #18181F
Border Bottom: 1px solid #2A2A38
Height      : 60px
Padding     : 0 32px
Position    : sticky top 0
z-index     : 100
```

### Logo
```
Font Weight : 800
Font Size   : 20px
Color       : #7B61FF
Icon        : 28x28px, border-radius 8px
Icon BG     : linear-gradient(135deg, #7B61FF, #9D87FF)
```

---

## Tabs (Detail Form)

```
Active:
  Color       : #7B61FF
  Font Weight : 700
  Border Bottom: 2px solid #7B61FF

Inactive:
  Color       : #8888AA
  Font Weight : 400
  Border Bottom: 2px solid transparent

Transition: color 0.15s
```

---

## Alerts

### Error
```
Background : #FF5F6D18
Border     : 1px solid #FF5F6D44
Color      : #FF5F6D
Padding    : 12px 16px
Border Radius: 10px
```

### Success
```
Background : #22D3A518
Border     : 1px solid #22D3A544
Color      : #22D3A5
Padding    : 12px 16px
Border Radius: 10px
```

---

## Backgrounds & Visual Atmosphere

Untuk menghindari tampilan flat, gunakan radial gradient tipis sebagai overlay:

```css
/* Layout utama */
background-image: radial-gradient(
  ellipse at 80% 0%,
  #7B61FF1A 0%,
  transparent 50%
);

/* Login page */
background-image: radial-gradient(
  ellipse at 60% 10%,
  #7B61FF18 0%,
  transparent 60%
);
```

---

## Avatars & Badges

### User Avatar
```
Size         : 26px circle
Background   : linear-gradient(135deg, #7B61FF, #B06CFE)
Color        : #FFFFFF
Font Size    : 11px
Font Weight  : 700
```

### User Badge (Navbar)
```
Background   : #7B61FF22
Border       : 1px solid #7B61FF44
Color        : #9D87FF
Padding      : 6px 12px
Border Radius: 8px
Font Size    : 13px
```

---

## Summary Design Tokens (CSS Variables)

```css
:root {
  --bg:            #0F0F13;
  --surface:       #18181F;
  --surface-hover: #1E1E28;
  --border:        #2A2A38;
  --accent:        #7B61FF;
  --accent-light:  #9D87FF;
  --accent-dim:    #7B61FF22;
  --success:       #22D3A5;
  --danger:        #FF5F6D;
  --text:          #E8E8F0;
  --text-muted:    #8888AA;
  --text-dim:      #55556A;

  --font-sans: 'DM Sans', 'Segoe UI', sans-serif;
  --font-mono: monospace;

  --radius-card:   14px;
  --radius-modal:  18px;
  --radius-input:  10px;
  --radius-btn:    10px;
}
```
```

## 1. Overview Project
Project ini adalah aplikasi Form Builder dinamis, terdiri dari Backend (Laravel, MySQL) dan Frontend (React, Vite, TypeScript, Tailwind). Fitur utama:
- Login/logout user
- Membuat form baru (dengan slug unik, deskripsi, limit response, allowed domain)
- Menambah pertanyaan ke form
- Submit jawaban ke form
- Dashboard user (lihat, hapus, kelola form)
- Proteksi route (hanya user login bisa akses dashboard)

## 2. Struktur Folder
```
backend/
  app/Http/Controllers/Api/v1/   # Controller API
  app/Models/                    # Model Eloquent
  database/migrations/           # File migrasi DB
  routes/api.php                 # Route API
  ...
frontend/
  src/pages/                     # Halaman utama FE
  src/component/                 # Komponen FE
  src/api/services/              # Service API FE
  src/types/                     # Tipe data FE
  ...
```

## 3. Cara Setup & Menjalankan Project
### Backend
```bash
cd backend
composer install
cp .env.example .env
# Edit .env DB sesuai lokal
php artisan key:generate
php artisan migrate
php artisan serve
```
### Frontend
```bash
cd frontend
npm install
npm run dev
```

## 4. Alur Kerja
- User login → dashboard
- Buat form → tambah pertanyaan
- Share link form ke user lain
- User submit jawaban
- Owner bisa lihat hasil response

## 5. API Endpoint Penting (Backend)
- `POST /api/v1/login` → login user
- `POST /api/v1/logout` → logout
- `GET /api/v1/forms` → list form milik user
- `POST /api/v1/forms` → buat form baru
- `GET /api/v1/forms/{slug}` → detail form
- `POST /api/v1/forms/{slug}/questions` → tambah pertanyaan
- `DELETE /api/v1/forms/{slug}/questions/{id}` → hapus pertanyaan
- `POST /api/v1/forms/{slug}/responses` → submit jawaban
- `GET /api/v1/forms/{slug}/responses` → lihat jawaban

## 6. Komponen & Halaman Utama (Frontend)
- `src/pages/Login.tsx` → halaman login
- `src/pages/Dashboard.tsx` → dashboard user
- `src/pages/CreateForm.tsx` → buat form
- `src/pages/FormDetail.tsx` → detail & kelola form
- `src/pages/FormSubmit.tsx` → submit jawaban
- `src/component/Navbar.tsx` → navbar
- `src/component/TagInput.tsx` → input domain
- `src/component/Toggle.tsx` → toggle switch
- `src/component/ProtectedLayout.tsx` → proteksi route

## 7. Style Guide (Frontend)
- Font: Inter, sans-serif
- Warna utama: #1A56DB (biru), #F3F4F6 (abu)
- Border radius: 8px
- Spasi antar elemen: 16px
- Gunakan Tailwind untuk styling

## 8. Tips Troubleshooting
- Error SQL `unknown column updated_at`: pastikan tabel forms ada kolom `created_at`, `updated_at`
- Blank screen FE: cek route di `App.tsx` dan `main.tsx`
- API error 401: pastikan token login tersimpan di localStorage

## 9. Contoh Kode Penting
### Backend: Membuat Form (Controller)
```php
public function store(Request $request)
{
    $validator = Validator::make($request->all(), [
        'name' => 'required',
        'slug' => ['required', 'unique:forms', 'regex:/^[A-Za-z0-9.-]+$/'],
    ]);
    if ($validator->fails()) {
        return response()->json([
            'message' => 'Invalid field',
            'errors'  => $validator->errors(),
        ], 422);
    }
    $form = Form::create([
        'name' => $request->name,
        'slug' => $request->slug,
        'description' => $request->description,
        'limit_one_response' => $request->limit_one_response ?? false,
        'creator_id' => $request->user()->id,
    ]);
    return response()->json([
        'message' => 'Form created',
        'form' => $form,
    ], 201);
}
```
### Frontend: Fetch Forms (Service)
```ts
export async function getForms(token: string) {
  return axios.get('/api/v1/forms', {
    headers: { Authorization: `Bearer ${token}` }
  });
}
```

---

> Dokumentasi ini bisa kamu tambahkan sendiri bagian catatan, command, atau kode lain yang kamu anggap penting. Good luck lombanya!
