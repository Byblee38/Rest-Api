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
