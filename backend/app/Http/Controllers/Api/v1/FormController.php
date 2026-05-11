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
