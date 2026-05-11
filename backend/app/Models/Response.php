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
