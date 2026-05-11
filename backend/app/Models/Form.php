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
