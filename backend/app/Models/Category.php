<?php

namespace App\Models;

use App\Models\Concerns\IsContent;
use App\Models\Concerns\PrunesOptionalJson;
use Illuminate\Database\Eloquent\Model;

/**
 * A product category: its card (home page slider, /products, /categories)
 * and its own page at /categories/{slug}, with an optional spotlight.
 */
class Category extends Model
{
    use IsContent, PrunesOptionalJson;

    protected $fillable = [
        'slug', 'title', 'description', 'description_width', 'image', 'crop', 'product_types', 'spotlight',
        'seo_title', 'seo_description', 'og_image', 'is_published', 'sort_order',
    ];

    protected $casts = [
        'crop' => 'array',
        'product_types' => 'array',
        'spotlight' => 'array',
        'description_width' => 'integer',
        'is_published' => 'boolean',
        'sort_order' => 'integer',
    ];
}
