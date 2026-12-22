<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    protected $fillable = [
        'name',
        'service_key',
        'category',
        'description',
        'features',
        'price',
        'unit',
        'quantity_type',
        'estimate',
        'calculatable',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'integer',
            'features' => 'array',
            'calculatable' => 'boolean',
            'is_active' => 'boolean',
        ];
    }
}
