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
