<?php

namespace App\Http\Resources;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Page;
use App\Models\Product;
use App\Models\Testimonial;

/**
 * Turns CMS records into the exact TypeScript shapes the Next.js site uses
 * (src/data/*.ts), so the website can swap its built-in data for the API's
 * without changing a component.
 */
class Transformers
{
    private static function seo(?string $title, ?string $description, ?string $ogImage, ?string $robots = null): array
    {
        return array_filter([
            'title' => $title ?: null,
            'description' => $description ?: null,
            'ogImage' => $ogImage ?: null,
            'robots' => $robots ?: null,
        ], fn ($v) => $v !== null) + ['title' => null, 'description' => null, 'ogImage' => null];
    }

    public static function page(Page $page): array
    {
        return [
            'slug' => $page->slug,
            'title' => $page->title,
            'seo' => self::seo($page->seo_title, $page->seo_description, $page->og_image, $page->robots) + [
                'keywords' => $page->seo_keywords ?: null,
            ],
            // Keyed by section, e.g. sections.hero. Hidden sections are left out.
            'sections' => (object) $page->sections
                ->where('is_published', true)
                ->mapWithKeys(fn ($section) => [$section->key => $section->content])
                ->all(),
            // Sections switched off in the admin: the website leaves them out.
            'hidden' => $page->sections->where('is_published', false)->pluck('key')->values()->all(),
            'updatedAt' => $page->updated_at?->toIso8601String(),
        ];
    }

    public static function brand(Brand $b): array
    {
        return [
            'name' => $b->name,
            'slug' => $b->slug,
            'titleLines' => $b->title_lines ?: [$b->name],
            'description' => (string) $b->description,
            'descriptionWidth' => $b->description_width,
            'layers' => array_values($b->layers ?? []),
            'shadow' => (string) $b->shadow,
            'photoPosition' => $b->photo_position ?: null,
            'detail' => $b->has_page ? [
                'tagline' => (string) $b->tagline,
                'intro' => (string) $b->intro,
                'story' => array_values($b->story ?? []),
                'categories' => array_values($b->categories ?? []),
                'highlights' => array_values($b->highlights ?? []),
                'gallery' => array_values($b->gallery ?? []),
                'hero' => (string) $b->hero_image,
            ] : null,
            'seo' => self::seo($b->seo_title, $b->seo_description, $b->og_image),
            'updatedAt' => $b->updated_at?->toIso8601String(),
        ];
    }

    public static function category(Category $c): array
    {
        return [
            'title' => $c->title,
            'slug' => $c->slug,
            'description' => (string) $c->description,
            'descriptionWidth' => $c->description_width,
            'image' => (string) $c->image,
            'crop' => $c->crop ?: ['left' => '0%', 'top' => '0%', 'width' => '100%', 'height' => '100%'],
            'productTypes' => array_values($c->product_types ?? []),
            'spotlight' => filled($c->spotlight['title'] ?? null) ? ['slug' => $c->slug] + $c->spotlight + ['keyBenefits' => []] : null,
            'seo' => self::seo($c->seo_title, $c->seo_description, $c->og_image),
            'updatedAt' => $c->updated_at?->toIso8601String(),
        ];
    }

    public static function product(Product $p): array
    {
        return array_filter([
            'id' => $p->code,
            'name' => $p->name,
            'summary' => (string) $p->summary,
            'brand' => (string) $p->brand,
            'brandSlug' => (string) $p->brand_slug,
            'categorySlug' => (string) $p->category_slug,
            'subCategory' => (string) $p->sub_category,
            'scent' => (string) $p->scent,
            'size' => (string) $p->size,
            'highlights' => array_values($p->highlights ?? []),
            'image' => (string) $p->image,
            'featured' => $p->featured ?: null,
        ], fn ($v) => $v !== null);
    }

    public static function testimonial(Testimonial $t): array
    {
        return array_filter([
            'quote' => $t->quote,
            'body' => (string) $t->body,
            'rating' => (string) $t->rating,
            'author' => $t->author ?: null,
            'badge' => $t->badge ?: null,
            'source' => $t->source ?: null,
            'date' => $t->date ?: null,
            'product' => $t->product ?: null,
            'image' => (string) $t->image,
            'imageAlt' => (string) $t->image_alt,
            'frame' => $t->frame ?: ['width' => 260, 'height' => 680, 'radius' => 57],
            'crop' => $t->crop ?: ['left' => '0%', 'top' => '0%', 'width' => '100%', 'height' => '100%'],
            'tilt' => (float) $t->tilt,
            'productTilt' => $t->product_tilt,
            'quoteAt' => $t->quote_at ?: ['x' => 100, 'y' => 40],
        ], fn ($v) => $v !== null);
    }
}
