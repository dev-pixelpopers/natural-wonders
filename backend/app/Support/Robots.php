<?php

namespace App\Support;

use App\Models\Setting;

/**
 * The website's robots.txt, built from Site settings → Search engines and
 * served to the website by GET /api/v1/robots (the CMS is the only place the
 * rules live, so the preview in the admin is exactly what crawlers get).
 *
 * - Indexing off: every crawler is kept out of the whole site.
 * - Indexing on: everything may be crawled except the blocked paths; AI
 *   training crawlers can be kept out separately; any extra lines are added
 *   as written; the sitemap's address goes last.
 */
class Robots
{
    /** Crawlers that collect pages to train AI models (not search engines or AI search answers). */
    public const AI_TRAINING_CRAWLERS = [
        'GPTBot', 'ClaudeBot', 'anthropic-ai', 'CCBot', 'Google-Extended', 'Applebot-Extended',
        'Bytespider', 'Meta-ExternalAgent', 'cohere-training-data-crawler', 'Diffbot', 'Omgilibot',
    ];

    public const DEFAULT_DISALLOW = ['/api/'];

    public static function indexing(): bool
    {
        return (bool) Setting::get('search_indexing', false);
    }

    public static function build(): string
    {
        $siteUrl = rtrim((string) Setting::get('site_url', ''), '/');
        $lines = ['# robots.txt: edited in the CMS under Site settings → Search engines', ''];

        if (! self::indexing()) {
            return implode("\n", [...$lines, '# Search engine indexing is switched off.', 'User-agent: *', 'Disallow: /', '']);
        }

        $lines[] = 'User-agent: *';
        $lines[] = 'Allow: /';
        foreach (self::disallowed() as $path) {
            $lines[] = 'Disallow: '.$path;
        }

        if (Setting::get('robots_block_ai', false)) {
            $lines[] = '';
            $lines[] = '# AI training crawlers';
            foreach (self::AI_TRAINING_CRAWLERS as $bot) {
                $lines[] = 'User-agent: '.$bot;
            }
            $lines[] = 'Disallow: /';
        }

        $extra = trim(str_replace("\r", '', (string) Setting::get('robots_extra', '')));
        if ($extra !== '') {
            $lines[] = '';
            $lines[] = $extra;
        }

        if ($siteUrl !== '') {
            $lines[] = '';
            $lines[] = 'Sitemap: '.$siteUrl.'/sitemap.xml';
        }

        return implode("\n", $lines)."\n";
    }

    /** @return list<string> blocked paths, each starting with "/" */
    public static function disallowed(): array
    {
        $paths = Setting::get('robots_disallow');
        $paths = is_array($paths) ? $paths : self::DEFAULT_DISALLOW;

        return collect($paths)
            ->map(fn ($p) => trim((string) $p))
            ->filter()
            ->map(fn ($p) => preg_match('#^https?://[^/]+(/.*)?$#i', $p, $m) ? ($m[1] ?? '/') : $p)
            ->map(fn ($p) => str_starts_with($p, '/') ? $p : '/'.$p)
            ->unique()
            ->values()
            ->all();
    }
}
