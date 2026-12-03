<?php

namespace App\Support;

use App\Models\Setting;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * The home page's Instagram feed. The access token lives in Site settings →
 * Instagram and never leaves this server: the website asks the CMS for the
 * posts. Instagram's media URLs are signed and expire, so the list is kept
 * for an hour. An empty list tells the website to show its built-in photos.
 */
class Instagram
{
    private const FIELDS = 'id,caption,media_type,media_url,thumbnail_url,permalink';

    /** @return list<array{id: string, mediaType: string, mediaUrl: string, thumbnailUrl?: string, permalink: string, caption?: string}> */
    public static function posts(int $limit = 5): array
    {
        $token = trim((string) Setting::get('instagram_access_token', ''));
        if ($token === '') {
            return [];
        }

        return Cache::remember('instagram:'.md5($token).":$limit", 3600, function () use ($token, $limit) {
            try {
                $res = Http::timeout(8)->get('https://graph.instagram.com/me/media', [
                    'fields' => self::FIELDS,
                    'limit' => $limit,
                    'access_token' => $token,
                ]);
                if (! $res->ok()) {
                    Log::warning('Instagram feed unavailable.', ['status' => $res->status()]);

                    return [];
                }

                return collect($res->json('data', []))
                    ->filter(fn ($m) => ! empty($m['media_url']))
                    ->map(fn ($m) => array_filter([
                        'id' => (string) $m['id'],
                        'mediaType' => (string) ($m['media_type'] ?? 'IMAGE'),
                        'mediaUrl' => (string) $m['media_url'],
                        'thumbnailUrl' => $m['thumbnail_url'] ?? null,
                        'permalink' => (string) ($m['permalink'] ?? ''),
                        'caption' => $m['caption'] ?? null,
                    ], fn ($v) => $v !== null))
                    ->values()->all();
            } catch (Throwable $e) {
                Log::warning('Instagram feed failed.', ['error' => $e->getMessage()]);

                return [];
            }
        });
    }

    /**
     * Long-lived tokens last 60 days; refreshing one (at least 24 hours old)
     * gives it another 60. Run daily by the scheduler (routes/console.php).
     */
    public static function refreshToken(): bool
    {
        $token = trim((string) Setting::get('instagram_access_token', ''));
        if ($token === '') {
            return false;
        }
        try {
            $res = Http::timeout(10)->get('https://graph.instagram.com/refresh_access_token', [
                'grant_type' => 'ig_refresh_token',
                'access_token' => $token,
            ]);
            if ($res->ok() && $res->json('access_token')) {
                Setting::set('instagram_access_token', $res->json('access_token'));
                Setting::set('instagram_token_refreshed_at', now()->toIso8601String());

                return true;
            }
        } catch (Throwable $e) {
            Log::warning('Instagram token refresh failed.', ['error' => $e->getMessage()]);
        }

        return false;
    }
}
