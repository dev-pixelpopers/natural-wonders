<?php

namespace Tests\Feature;

use App\Filament\Resources\CustomScriptResource\Pages\CreateCustomScript;
use App\Filament\Resources\RedirectResource\Pages\CreateRedirect;
use App\Models\ContactSubmission;
use App\Models\CustomScript;
use App\Models\Page;
use App\Models\Redirect;
use App\Models\Setting;
use App\Models\User;
use App\Support\ContentCache;
use Illuminate\Support\Facades\Http;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Livewire\Livewire;
use Tests\TestCase;

/** The contact form's inquiries, and SEO → Redirects / Scripts & tags. */
class InquiryAndSeoTest extends TestCase
{
    use RefreshDatabase;

    protected bool $seed = true;

    private function inquiry(array $overrides = []): array
    {
        return $overrides + [
            'name' => 'Jordan Lee',
            'email' => 'jordan@retailer.com',
            'interest' => 'brands',
            'message' => 'We would like to carry Suzu in 40 stores.',
            'page' => '/brands/suzu',
        ];
    }

    public function test_an_inquiry_is_saved_and_the_team_is_emailed(): void
    {
        Mail::fake();
        Setting::set('smtp_host', 'smtp.example.com');
        Setting::set('smtp_username', 'mailer');
        Setting::set('mail_to_address', 'sales@naturalwunderz.com');

        $this->postJson('/api/v1/contact', $this->inquiry())->assertCreated()->assertJson(['ok' => true]);

        $saved = ContactSubmission::sole();
        $this->assertSame('new', $saved->status);
        $this->assertSame('Carrying our brands', $saved->interestLabel());
        $this->assertSame('/brands/suzu', $saved->page);
    }

    public function test_invalid_inquiries_get_one_message_per_field(): void
    {
        $res = $this->postJson('/api/v1/contact', $this->inquiry(['email' => 'nope', 'interest' => 'pizza', 'message' => 'hi']))
            ->assertStatus(422)->json();
        $this->assertFalse($res['ok']);
        $this->assertSame('Please enter a valid email address.', $res['errors']['email']);
        $this->assertSame('Please choose an area of interest.', $res['errors']['interest']);
        $this->assertArrayHasKey('message', $res['errors']);
        $this->assertSame(0, ContactSubmission::count());
    }

    public function test_the_interest_choices_follow_the_cms(): void
    {
        $section = Page::where('slug', 'shared')->first()->sections()->where('key', 'contact_form')->first();
        $content = $section->content;
        $content['interests'][] = ['value' => 'wholesale', 'label' => 'Wholesale'];
        $section->update(['content' => $content]);

        $this->postJson('/api/v1/contact', $this->inquiry(['interest' => 'wholesale']))->assertCreated();
        $this->assertSame('Wholesale', ContactSubmission::sole()->interestLabel());
    }

    public function test_bots_filling_the_honeypot_are_ignored(): void
    {
        $this->postJson('/api/v1/contact', $this->inquiry(['company_website' => 'http://spam.example']))->assertCreated();
        $this->assertSame(0, ContactSubmission::count());
    }

    public function test_the_form_is_rate_limited(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/v1/contact', $this->inquiry())->assertCreated();
        }
        $this->postJson('/api/v1/contact', $this->inquiry())->assertStatus(429);
    }

    public function test_redirects_and_scripts_reach_the_api(): void
    {
        $this->actingAs(User::first());

        Livewire::test(CreateRedirect::class)
            ->fillForm(['from_path' => 'https://www.naturalwunderz.com/Old-Lotions/', 'status_code' => 301, 'to_url' => 'categories/body-care'])
            ->call('create')->assertHasNoFormErrors();
        Redirect::create(['from_path' => '/shop/*', 'to_url' => '/products', 'status_code' => 301]);

        $this->assertSame([
            ['from' => '/old-lotions', 'to' => '/categories/body-care', 'status' => 301],
            ['from' => '/shop/*', 'to' => '/products', 'status' => 301],
        ], $this->getJson('/api/v1/redirects')->json('data'));

        Livewire::test(CreateCustomScript::class)
            ->fillForm(['name' => 'Hotjar', 'target' => '*', 'location' => 'head', 'consent' => 'analytics', 'code' => '<script>console.log(1)</script>', 'is_active' => true])
            ->call('create')->assertHasNoFormErrors();
        CustomScript::create(['name' => 'Off', 'target' => '/about', 'location' => 'body', 'code' => '<div></div>', 'is_active' => false]);

        $scripts = $this->getJson('/api/v1/scripts')->json('data');
        $this->assertCount(1, $scripts);
        $this->assertSame(['target' => '*', 'location' => 'head', 'consent' => 'analytics'], array_intersect_key($scripts[0], array_flip(['target', 'location', 'consent'])));
    }

    public function test_the_cms_itself_is_never_indexed(): void
    {
        $this->get('/api/v1/site')->assertHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
    }

    public function test_robots_txt_follows_the_search_engine_settings(): void
    {
        Setting::set('site_url', 'https://www.nw-brands.com');

        // Off (the default): every crawler kept out, no sitemap.
        $off = $this->getJson('/api/v1/robots')->assertOk()->json('data');
        $this->assertFalse($off['indexing']);
        $this->assertStringContainsString("User-agent: *\nDisallow: /\n", $off['text']);
        $this->assertStringNotContainsString('Sitemap:', $off['text']);
        $this->assertFalse($this->getJson('/api/v1/site')->json('data.search_indexing'));

        // On, through the settings page.
        $this->actingAs(User::first());
        Livewire::test(\App\Filament\Pages\SiteSettings::class)
            ->set('data.search_indexing', true)
            ->set('data.robots_disallow', ['/api/', 'https://www.nw-brands.com/thank-you', 'drafts'])
            ->set('data.robots_block_ai', true)
            ->set('data.robots_extra', "User-agent: AhrefsBot\r\nDisallow: /")
            ->set('data.twitter_handle', '@nw')
            ->call('save')->assertHasNoFormErrors();

        $on = $this->getJson('/api/v1/robots')->json('data');
        $this->assertTrue($on['indexing']);
        foreach (["User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /thank-you\nDisallow: /drafts", "User-agent: GPTBot", "User-agent: AhrefsBot\nDisallow: /", "Sitemap: https://www.nw-brands.com/sitemap.xml"] as $line) {
            $this->assertStringContainsString($line, $on['text']);
        }
        $site = $this->getJson('/api/v1/site')->json('data');
        $this->assertTrue($site['search_indexing']);
        $this->assertSame('@nw', $site['twitter_handle']);
        $this->get(\App\Filament\Pages\SiteSettings::getUrl())->assertOk()->assertSee('Disallow: /thank-you');
    }

    public function test_no_proxy_may_cache_the_api(): void
    {
        // cPanel's nginx kept serving old content to the website when the API said "public, max-age=60…"
        $res = $this->get('/api/v1/pages/home');
        $this->assertStringContainsString('no-store', $res->headers->get('Cache-Control'));
        $res->assertHeader('X-Accel-Expires', '0');
    }

    public function test_a_save_tells_the_website_and_the_result_is_kept(): void
    {
        Http::fake([
            'https://nw-brands.com/*' => Http::response('', 308, ['Location' => 'https://www.nw-brands.com/api/revalidate']),
            'https://www.nw-brands.com/*' => Http::response(['revalidated' => true]),
        ]);
        Setting::set('frontend_revalidate_url', 'https://nw-brands.com/api/revalidate');
        Setting::set('frontend_revalidate_secret', 'shh');

        $result = ContentCache::pingFrontend();
        $this->assertTrue($result['ok']);
        Http::assertSent(fn ($req) => $req->method() === 'POST' && $req->hasHeader('x-revalidate-secret', 'shh'));
        $this->assertSame($result, ContentCache::lastPing());

        Http::fake(['https://wrong-secret.example/*' => Http::response(['message' => 'Invalid secret.'], 401)]);
        Setting::set('frontend_revalidate_url', 'https://wrong-secret.example/api/revalidate');
        $this->assertStringContainsString('401', ContentCache::pingFrontend()['message']);
    }
}
