<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\Transformers as T;
use App\Models\Brand;
use App\Models\Category;
use App\Models\CustomScript;
use App\Models\Page;
use App\Models\Product;
use App\Models\Redirect;
use App\Models\Setting;
use App\Models\Testimonial;
use App\Support\ContentCache;
use App\Support\Robots;
use App\Support\Instagram;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Read-only content for the website. Every response is cached until content
 * changes (see ContentCache).
 *
 * Page content is marked no-store so no proxy in front of the CMS (cPanel's
 * nginx, a CDN) keeps an old copy: the website caches the content itself and
 * re-fetches it the moment the CMS says something changed. A proxy that
 * answered that re-fetch with its old copy would put stale content back on
 * the website for minutes.
 */
class ContentController extends Controller
{
    private function respond(mixed $data): JsonResponse
    {
        abort_if($data === null, 404);

        return response()->json(['data' => $data])
            ->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
            ->header('X-Accel-Expires', '0'); // nginx: never cache, whatever its defaults
    }

    public function site(): JsonResponse
    {
        return $this->respond(ContentCache::remember('site', fn () => Setting::publicValues()));
    }

    /** Published pages (the website hides switched-off pages from menus and the sitemap). */
    public function pages(): JsonResponse
    {
        return $this->respond(ContentCache::remember('pages', fn () => Page::published()->ordered()
            ->where('slug', '!=', 'shared')
            ->get(['slug', 'title', 'robots', 'updated_at'])
            ->map(fn (Page $p) => ['slug' => $p->slug, 'title' => $p->title, 'robots' => $p->robots, 'updatedAt' => $p->updated_at?->toIso8601String()])
            ->all()));
    }

    public function page(string $slug): JsonResponse
    {
        return $this->respond(ContentCache::remember("page:$slug", function () use ($slug) {
            $page = Page::with('sections')->where('slug', $slug)
                // The shared sections are always "published"; other pages can be switched off.
                ->where(fn ($q) => $q->where('is_published', true)->orWhere('slug', 'shared'))
                ->first();

            return $page ? T::page($page) : null;
        }));
    }

    public function brands(): JsonResponse
    {
        return $this->respond(ContentCache::remember('brands', fn () => Brand::published()->ordered()->get()
            ->map(fn (Brand $b) => T::brand($b))->all()));
    }

    public function brand(string $slug): JsonResponse
    {
        return $this->respond(ContentCache::remember("brand:$slug", function () use ($slug) {
            $brand = Brand::published()->where('slug', $slug)->first();

            return $brand ? T::brand($brand) : null;
        }));
    }

    public function categories(): JsonResponse
    {
        return $this->respond(ContentCache::remember('categories', fn () => Category::published()->ordered()->get()
            ->map(fn (Category $c) => T::category($c))->all()));
    }

    public function category(string $slug): JsonResponse
    {
        return $this->respond(ContentCache::remember("category:$slug", function () use ($slug) {
            $category = Category::published()->where('slug', $slug)->first();

            return $category ? T::category($category) : null;
        }));
    }

    /** ?category=body-care&brand=suzu&featured=1 */
    public function products(Request $request): JsonResponse
    {
        $filters = array_filter($request->only(['category', 'brand', 'featured']));
        ksort($filters);

        return $this->respond(ContentCache::remember('products:'.md5(json_encode($filters)), function () use ($filters) {
            $query = Product::published()->ordered();
            if (! empty($filters['category'])) {
                $query->where('category_slug', $filters['category']);
            }
            if (! empty($filters['brand'])) {
                $query->where('brand_slug', $filters['brand']);
            }
            if (! empty($filters['featured'])) {
                $query->where('featured', true);
            }

            return $query->get()->map(fn (Product $p) => T::product($p))->all();
        }));
    }

    public function testimonials(): JsonResponse
    {
        return $this->respond(ContentCache::remember('testimonials', fn () => Testimonial::published()->ordered()->get()
            ->map(fn (Testimonial $t) => T::testimonial($t))->all()));
    }

    /** The latest Instagram posts, fetched with the token saved in Site settings (never exposed). */
    public function instagram(Request $request): JsonResponse
    {
        $limit = max(1, min(12, (int) $request->query('limit', 5)));

        return response()->json(['data' => Instagram::posts($limit)])
            ->header('Cache-Control', 'public, max-age=300');
    }

    /** Active redirects (SEO → Redirects): exact paths first, then folder rules (longest first). */
    public function redirects(): JsonResponse
    {
        return $this->respond(ContentCache::remember('redirects', fn () => Redirect::active()->get()
            ->sortBy(fn (Redirect $r) => [$r->isWildcard() ? 1 : 0, -strlen($r->from_path)])
            ->map(fn (Redirect $r) => ['from' => $r->from_path, 'to' => $r->to_url, 'status' => $r->status_code])
            ->values()->all()));
    }

    /** Active code snippets (SEO → Scripts & tags), in the admin's order. */
    public function scripts(): JsonResponse
    {
        return $this->respond(ContentCache::remember('scripts', fn () => CustomScript::active()->orderBy('sort_order')->orderBy('id')->get()
            ->map(fn (CustomScript $s) => ['id' => $s->id, 'target' => $s->target, 'location' => $s->location, 'consent' => $s->consent ?: 'none', 'code' => $s->code])
            ->all()));
    }

    /** The website's robots.txt and whether search engines may index it (Site settings → Search engines). */
    public function robots(): JsonResponse
    {
        return $this->respond(ContentCache::remember('robots', fn () => [
            'indexing' => Robots::indexing(),
            'text' => Robots::build(),
        ]));
    }

    /** Every public URL with its last change, for the website's sitemap. */
    public function sitemap(): JsonResponse
    {
        return $this->respond(ContentCache::remember('sitemap', function () {
            $iso = fn ($m) => $m->updated_at?->toIso8601String();
            $pages = Page::published()->where('slug', '!=', 'shared')
                ->where('robots', 'not like', 'noindex%')
                ->get(['slug', 'updated_at'])
                ->map(fn (Page $p) => ['path' => $p->slug === 'home' ? '/' : '/'.$p->slug, 'updatedAt' => $iso($p)]);

            return $pages
                ->concat(Brand::published()->where('has_page', true)->get(['slug', 'updated_at'])->map(fn ($b) => ['path' => '/brands/'.$b->slug, 'updatedAt' => $iso($b)]))
                ->concat(Category::published()->get(['slug', 'updated_at'])->map(fn ($c) => ['path' => '/categories/'.$c->slug, 'updatedAt' => $iso($c)]))
                ->values()->all();
        }));
    }
}
