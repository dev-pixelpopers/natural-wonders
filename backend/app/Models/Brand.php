<?php

namespace App\Models;

use App\Models\Concerns\IsContent;
use App\Models\Concerns\PrunesOptionalJson;
use Illuminate\Database\Eloquent\Model;

/**
 * One of the Natural Wunderz brands: its card (home page and /brands), and
 * its own page at /brands/{slug} (tagline, story, highlights, gallery).
 */
class Brand extends Model
{
    use IsContent, PrunesOptionalJson;

    protected $fillable = [
        'slug', 'name', 'title_lines', 'description', 'description_width', 'layers', 'shadow', 'photo_position',
        'tagline', 'intro', 'story', 'categories', 'highlights', 'gallery', 'hero_image', 'has_page',
        'seo_title', 'seo_description', 'og_image', 'is_published', 'sort_order',
    ];

    protected $casts = [
        'title_lines' => 'array',
        'layers' => 'array',
        'story' => 'array',
        'categories' => 'array',
        'highlights' => 'array',
        'gallery' => 'array',
        'description_width' => 'integer',
        'has_page' => 'boolean',
        'is_published' => 'boolean',
        'sort_order' => 'integer',
    ];
}
