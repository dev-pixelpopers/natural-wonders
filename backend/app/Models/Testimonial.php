<?php

namespace App\Models;

use App\Models\Concerns\IsContent;
use App\Models\Concerns\PrunesOptionalJson;
use Illuminate\Database\Eloquent\Model;

/** A customer review in the "What people are saying" slider. */
class Testimonial extends Model
{
    use IsContent, PrunesOptionalJson;

    protected $fillable = [
        'quote', 'body', 'rating', 'author', 'badge', 'source', 'date', 'product', 'image', 'image_alt',
        'frame', 'crop', 'tilt', 'product_tilt', 'quote_at', 'is_published', 'sort_order',
    ];

    protected $casts = [
        'frame' => 'array',
        'crop' => 'array',
        'quote_at' => 'array',
        'tilt' => 'float',
        'product_tilt' => 'float',
        'is_published' => 'boolean',
        'sort_order' => 'integer',
    ];
}
