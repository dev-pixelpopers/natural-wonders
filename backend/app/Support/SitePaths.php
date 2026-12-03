<?php

namespace App\Support;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Page;
use Illuminate\Support\Facades\Schema;

/**
 * Every page of the website as path → label, for pickers in the admin
 * (Scripts → "Add to", Redirects → "Send visitors to").
 */
class SitePaths
{
    /** @return array<string, string> */
    public static function all(): array
    {
        $paths = [];
        if (Schema::hasTable('pages')) {
            Page::query()->where('slug', '!=', 'shared')->orderBy('sort_order')->get(['slug', 'title'])
                ->each(function (Page $p) use (&$paths) {
                    $paths[$p->slug === 'home' ? '/' : '/'.$p->slug] = $p->title;
                });
        }
        if (Schema::hasTable('brands')) {
            Brand::query()->where('has_page', true)->orderBy('sort_order')->get(['slug', 'name'])
                ->each(function (Brand $b) use (&$paths) {
                    $paths['/brands/'.$b->slug] = 'Brand · '.$b->name;
                });
        }
        if (Schema::hasTable('categories')) {
            Category::query()->orderBy('sort_order')->get(['slug', 'title'])
                ->each(function (Category $c) use (&$paths) {
                    $paths['/categories/'.$c->slug] = 'Category · '.$c->title;
                });
        }

        return $paths ?: ['/' => 'Home'];
    }

    /** "/about" → "About Us (/about)"; unknown paths are shown as typed. */
    public static function label(?string $path): string
    {
        if ($path === null || $path === '' || $path === '*') {
            return 'All pages';
        }
        $label = self::all()[$path] ?? null;

        return $label ? "$label ($path)" : $path;
    }
}
