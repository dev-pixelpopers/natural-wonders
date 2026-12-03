<?php

namespace App\Models;

use App\Models\Concerns\IsContent;
use Illuminate\Database\Eloquent\Model;

/** A product in the catalogue (category pages and brand collections). */
class Product extends Model
{
    use IsContent;

    protected $fillable = [
        'code', 'name', 'summary', 'brand', 'brand_slug', 'category_slug', 'sub_category', 'scent', 'size',
        'highlights', 'image', 'featured', 'is_published', 'sort_order',
    ];

    protected $casts = [
        'highlights' => 'array',
        'featured' => 'boolean',
        'is_published' => 'boolean',
        'sort_order' => 'integer',
    ];

    protected static function booted(): void
    {
        // The brand's display name follows the brand picked (a seeded name such as
        // "Natural Wunderz Men" is kept until the brand is changed).
        static::saving(function (Product $product) {
            $changed = blank($product->brand) || ($product->exists && $product->isDirty('brand_slug') && ! $product->isDirty('brand'));
            if ($changed && $product->brand_slug) {
                $product->brand = Brand::where('slug', $product->brand_slug)->value('name') ?? $product->brand;
            }
        });
    }
}
