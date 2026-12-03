<?php

namespace Tests\Feature;

use App\Filament\Pages\Navigation as NavigationPage;
use App\Filament\Pages\SiteSettings;
use App\Filament\Resources\BrandResource;
use App\Filament\Resources\BrandResource\Pages\EditBrand;
use App\Filament\Resources\CategoryResource;
use App\Filament\Resources\CategoryResource\Pages\EditCategory;
use App\Filament\Resources\ContactSubmissionResource;
use App\Filament\Resources\CustomScriptResource;
use App\Filament\Resources\PageResource;
use App\Filament\Resources\PageResource\Pages\EditPage;
use App\Filament\Resources\ProductResource;
use App\Filament\Resources\ProductResource\Pages\CreateProduct;
use App\Filament\Resources\ProductResource\Pages\EditProduct;
use App\Filament\Resources\RedirectResource;
use App\Filament\Resources\TestimonialResource;
use App\Filament\Resources\TestimonialResource\Pages\EditTestimonial;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Page;
use App\Models\Product;
use App\Models\Setting;
use App\Models\Testimonial;
use App\Models\User;
use App\Support\Navigation;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Livewire\Livewire;
use Tests\TestCase;

/**
 * The admin opens every screen, and opening a record and saving it without
 * changes leaves its content exactly as it was (the page forms are generated
 * from the content's shape, so this guards against silent reshaping).
 */
class AdminTest extends TestCase
{
    use RefreshDatabase;

    protected bool $seed = true;

    protected function setUp(): void
    {
        parent::setUp();
        $this->actingAs(User::first());
    }

    private function assertSameContent(mixed $before, mixed $after, string $label): void
    {
        $this->assertEquals(json_decode(json_encode($before), true), json_decode(json_encode($after), true), "$label changed after an unchanged save");
    }

    public function test_every_admin_screen_opens(): void
    {
        foreach ([
            '/admin',
            PageResource::getUrl(), BrandResource::getUrl(), BrandResource::getUrl('create'),
            CategoryResource::getUrl(), ProductResource::getUrl(), ProductResource::getUrl('create'),
            TestimonialResource::getUrl(), ContactSubmissionResource::getUrl(),
            RedirectResource::getUrl(), RedirectResource::getUrl('create'),
            CustomScriptResource::getUrl(), CustomScriptResource::getUrl('create'),
            SiteSettings::getUrl(), NavigationPage::getUrl(),
        ] as $url) {
            $this->assertSame(200, $this->get($url)->status(), "$url doesn't open");
        }
        foreach (Page::all() as $page) {
            $this->get(PageResource::getUrl('edit', ['record' => $page]))->assertOk();
        }
        $this->get(BrandResource::getUrl('edit', ['record' => Brand::first()]))->assertOk();
        $this->get(CategoryResource::getUrl('edit', ['record' => Category::first()]))->assertOk();
        $this->get(ProductResource::getUrl('edit', ['record' => Product::first()]))->assertOk();
        $this->get(TestimonialResource::getUrl('edit', ['record' => Testimonial::first()]))->assertOk();
    }

    public function test_every_page_survives_an_unchanged_save(): void
    {
        foreach (Page::with('sections')->get() as $page) {
            $before = $page->sections->mapWithKeys(fn ($s) => [$s->key => $s->content])->all();
            $seo = $page->only(['title', 'seo_title', 'seo_description', 'robots', 'is_published']);
            Livewire::test(EditPage::class, ['record' => $page->getRouteKey()])->call('save')->assertHasNoFormErrors();
            $fresh = $page->fresh('sections');
            $this->assertSameContent($before, $fresh->sections->mapWithKeys(fn ($s) => [$s->key => $s->content])->all(), "page {$page->slug}");
            $this->assertSameContent($seo, $fresh->only(array_keys($seo)), "page {$page->slug} SEO");
        }
        // Saving pages must not reshuffle the menus.
        $links = fn (array $items) => array_map(fn ($i) => [$i['page'], $i['url'], $i['label']], $items);
        $this->assertSame($links(Navigation::DEFAULTS['nav_main']), $links(Navigation::items('nav_main')));
    }

    public function test_a_section_edit_reaches_the_api_and_hidden_sections_are_reported(): void
    {
        $page = Page::where('slug', 'about')->firstOrFail();
        Livewire::test(EditPage::class, ['record' => $page->getRouteKey()])
            ->set('data.sections_content.story.title', 'Made Here, Since 1994.')
            ->set('data.sections_visible.journey', false)
            ->set('data.seo_title', 'About Natural Wunderz')
            ->call('save')
            ->assertHasNoFormErrors();

        $api = $this->getJson('/api/v1/pages/about')->assertOk()->json('data');
        $this->assertSame('Made Here, Since 1994.', $api['sections']['story']['title']);
        $this->assertArrayNotHasKey('journey', $api['sections']);
        $this->assertSame(['journey'], $api['hidden']);
        $this->assertSame('About Natural Wunderz', $api['seo']['title']);
    }

    public function test_an_unpublished_page_leaves_the_api_and_sitemap(): void
    {
        Page::where('slug', 'resources')->update(['is_published' => false]);
        Page::where('slug', 'resources')->first()->touch();
        $this->getJson('/api/v1/pages/resources')->assertNotFound();
        $this->assertNotContains('resources', array_column($this->getJson('/api/v1/pages')->json('data'), 'slug'));
        $this->assertNotContains('/resources', array_column($this->getJson('/api/v1/sitemap')->json('data'), 'path'));
        // The shared sections are always served.
        $this->getJson('/api/v1/pages/shared')->assertOk()->assertJsonPath('data.sections.contact_form.interests.0.value', 'brands');
    }

    public function test_brands_categories_products_and_reviews_survive_an_unchanged_save(): void
    {
        foreach (Brand::all() as $brand) {
            $before = $this->getJson('/api/v1/brands/'.$brand->slug)->json('data');
            Livewire::test(EditBrand::class, ['record' => $brand->getRouteKey()])->call('save')->assertHasNoFormErrors();
            $after = $this->getJson('/api/v1/brands/'.$brand->slug)->json('data');
            unset($before['updatedAt'], $after['updatedAt']);
            $this->assertSameContent($before, $after, "brand {$brand->slug}");
        }
        foreach (Category::all() as $category) {
            $before = $this->getJson('/api/v1/categories/'.$category->slug)->json('data');
            Livewire::test(EditCategory::class, ['record' => $category->getRouteKey()])->call('save')->assertHasNoFormErrors();
            $after = $this->getJson('/api/v1/categories/'.$category->slug)->json('data');
            unset($before['updatedAt'], $after['updatedAt']);
            $this->assertSameContent($before, $after, "category {$category->slug}");
        }
        $products = $this->getJson('/api/v1/products')->json('data');
        foreach (Product::all() as $product) {
            Livewire::test(EditProduct::class, ['record' => $product->getRouteKey()])->call('save')->assertHasNoFormErrors();
        }
        $this->assertSameContent($products, $this->getJson('/api/v1/products')->json('data'), 'products');
        $reviews = $this->getJson('/api/v1/testimonials')->json('data');
        foreach (Testimonial::all() as $t) {
            Livewire::test(EditTestimonial::class, ['record' => $t->getRouteKey()])->call('save')->assertHasNoFormErrors();
        }
        $this->assertSameContent($reviews, $this->getJson('/api/v1/testimonials')->json('data'), 'reviews');
    }

    public function test_a_new_product_appears_in_its_category(): void
    {
        Livewire::test(CreateProduct::class)
            ->fillForm([
                'name' => 'Coconut Milk Body Lotion',
                'code' => 'nw-coconut-lotion',
                'brand_slug' => 'natural-wunderz',
                'category_slug' => 'body-care',
                'sub_category' => 'Body Lotion',
                'image' => '/assets/images/portfolio-mango.jpg',
                'is_published' => true,
            ])
            ->call('create')
            ->assertHasNoFormErrors();

        $product = collect($this->getJson('/api/v1/products?category=body-care')->json('data'))->firstWhere('id', 'nw-coconut-lotion');
        $this->assertSame('Natural Wunderz', $product['brand']);
    }

    public function test_site_settings_save_and_secrets_stay_private(): void
    {
        Livewire::test(SiteSettings::class)
            ->set('data.company_email', 'hello@naturalwunderz.com')
            ->set('data.google_analytics_id', 'G-ABC123')
            ->set('data.smtp_password', 'secret-pass')
            ->set('data.instagram_access_token', 'IGQ-token')
            ->call('save')
            ->assertHasNoFormErrors();

        $site = $this->getJson('/api/v1/site')->json('data');
        $this->assertSame('hello@naturalwunderz.com', $site['company_email']);
        $this->assertSame('G-ABC123', $site['google_analytics_id']);
        $this->assertArrayNotHasKey('smtp_password', $site);
        $this->assertArrayNotHasKey('instagram_access_token', $site);
        $this->assertSame('IGQ-token', Setting::get('instagram_access_token'));

        // Saving again with the secret fields left empty keeps them.
        Livewire::test(SiteSettings::class)->call('save')->assertHasNoFormErrors();
        $this->assertSame('secret-pass', Setting::get('smtp_password'));
        $this->assertSame('IGQ-token', Setting::get('instagram_access_token'));
    }

    public function test_navigation_saves_and_the_api_serves_it(): void
    {
        Livewire::test(NavigationPage::class)
            ->set('data.nav_legal', [
                ['kind' => 'page', 'page' => 'privacy', 'url' => null, 'label' => 'Privacy Policy', 'new_tab' => false],
                ['kind' => 'link', 'page' => null, 'url' => 'https://example.com/ccpa', 'label' => 'Do Not Sell', 'new_tab' => true],
            ])
            ->call('save')
            ->assertHasNoFormErrors();

        $legal = $this->getJson('/api/v1/site')->json('data.nav_legal');
        $this->assertSame('Privacy Policy', $legal[0]['label']);
        $this->assertSame('https://example.com/ccpa', $legal[1]['url']);
    }
}
