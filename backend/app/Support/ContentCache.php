<?php

namespace App\Support;

use App\Models\Setting;
use Closure;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Caches public API responses and drops them all whenever content changes.
 *
 * Every cached response key carries a version number; bumping the version
 * (on any content save or delete) makes every old entry unreachable at once,
 * which works on every cache store — no tags needed.
 *
 * After a bump it also pings the frontend's on-demand revalidation endpoint,
 * when one is configured under Site Settings → Frontend, so the Next.js site
 * re-renders with the new content instead of waiting for its cache to expire.
 */
class ContentCache
{
    private const VERSION_KEY = 'content-cache-version';

    private const TTL_SECONDS = 3600;

    private static bool $revalidateQueued = false;

    public static function remember(string $key, Closure $callback): mixed
    {
        return Cache::remember(self::key($key), self::TTL_SECONDS, $callback);
    }

    public static function bust(): void
    {
        Cache::forever(self::VERSION_KEY, self::version() + 1);

        // Several models can change in one request (a save plus its sections):
        // ping the frontend once, after the response is sent.
        if (! self::$revalidateQueued) {
            self::$revalidateQueued = true;
            app()->terminating(fn () => self::revalidateFrontend());
        }
    }

    private static function key(string $key): string
    {
        return 'api:v'.self::version().':'.$key;
    }

    private static function version(): int
    {
        return (int) Cache::get(self::VERSION_KEY, 1);
    }

    private const STATUS_KEY = 'frontend-revalidate-status';

    private static function revalidateFrontend(): void
    {
        self::$revalidateQueued = false;
        self::pingFrontend();
    }

    /**
     * Tells the website to refresh. Returns (and remembers, for Site settings
     * → Frontend) what happened: ['ok' => bool, 'message' => string, 'at' => ISO time].
     *
     * Redirects are followed as POST (strict), so an address such as
     * https://nw-brands.com/… that redirects to https://www.nw-brands.com/…
     * still works, though the final address is better.
     */
    public static function pingFrontend(): array
    {
        $url = trim((string) Setting::get('frontend_revalidate_url', ''));
        $secret = (string) Setting::get('frontend_revalidate_secret', '');

        if ($url === '' || $secret === '') {
            return ['ok' => false, 'message' => 'No revalidation URL or secret saved.', 'at' => now()->toIso8601String()];
        }

        try {
            $response = Http::timeout(10)
                ->withOptions(['allow_redirects' => ['max' => 3, 'strict' => true, 'track_redirects' => true]])
                ->withHeaders(['x-revalidate-secret' => $secret])
                ->post($url, ['tag' => 'cms']);
            $redirected = $response->header('X-Guzzle-Redirect-History') !== '';
            $status = [
                'ok' => $response->successful(),
                'message' => $response->successful()
                    ? 'The website refreshed'.($redirected ? ' (the URL redirects — save the final address, e.g. with www.)' : '').'.'
                    : ($response->status() === 401
                        ? 'The website refused the secret (401): it must match REVALIDATE_SECRET on the website, then redeploy it.'
                        : 'The website answered HTTP '.$response->status().'.'),
            ];
        } catch (Throwable $exception) {
            Log::warning('Frontend revalidation failed.', ['error' => $exception->getMessage()]);
            $status = ['ok' => false, 'message' => 'Could not reach the website: '.$exception->getMessage()];
        }

        $status['at'] = now()->toIso8601String();
        Cache::forever(self::STATUS_KEY, $status);

        return $status;
    }

    /** The last refresh attempt, or null before the first. */
    public static function lastPing(): ?array
    {
        return Cache::get(self::STATUS_KEY);
    }
}
