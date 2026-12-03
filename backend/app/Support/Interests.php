<?php

namespace App\Support;

use App\Models\Page;

/**
 * The contact form's "Area of interest" choices, edited under
 * Pages → Shared sections → Contact form. value → label.
 */
class Interests
{
    public const DEFAULTS = [
        'brands' => 'Carrying our brands',
        'products' => 'Our products',
        'private-label' => 'Contract Manufacturing',
        'other' => 'Something else',
    ];

    /** @return array<string, string> */
    public static function options(): array
    {
        $section = Page::where('slug', 'shared')->first()?->sections()->where('key', 'contact_form')->first();
        $items = collect($section?->content['interests'] ?? [])
            ->filter(fn ($item) => is_array($item) && filled($item['value'] ?? null))
            ->mapWithKeys(fn ($item) => [(string) $item['value'] => (string) ($item['label'] ?? $item['value'])]);

        return $items->isNotEmpty() ? $items->all() : self::DEFAULTS;
    }
}
