<?php

namespace App\Filament\Pages;

use App\Filament\Support\Fields;
use App\Models\Setting;
use App\Support\Mailer;
use App\Support\Robots;
use Illuminate\Support\HtmlString;
use Filament\Forms;
use Filament\Forms\Concerns\InteractsWithForms;
use Filament\Forms\Contracts\HasForms;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Filament\Schemas\Components as SchemaComponents;
use Filament\Schemas\Schema;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Throwable;

/**
 * Site-wide settings: SEO defaults, company details, social links,
 * analytics, email (SMTP, notifications, auto-reply), Instagram and the
 * frontend connection.
 */
class SiteSettings extends Page implements HasForms
{
    use InteractsWithForms;

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-cog-6-tooth';

    protected static string|\UnitEnum|null $navigationGroup = 'Settings';

    protected static ?string $navigationLabel = 'Site settings';

    protected static ?string $title = 'Site settings';

    protected static ?int $navigationSort = 1;

    protected string $view = 'filament.pages.site-settings';

    /** Every key this page edits (its form's field names). */
    private const KEYS = [
        'site_name', 'site_title', 'site_description', 'site_keywords', 'site_url', 'default_og_image', 'favicon', 'apple_touch_icon',
        'company_name', 'company_email', 'company_phone', 'company_address', 'company_location', 'copyright',
        'social_instagram', 'social_facebook', 'social_tiktok', 'social_linkedin', 'social_youtube', 'social_x', 'social_pinterest',
        'google_analytics_id', 'google_tag_manager_id', 'meta_pixel_id', 'tiktok_pixel_id', 'google_ads_id', 'google_site_verification', 'bing_site_verification',
        'smtp_host', 'smtp_port', 'smtp_username', 'smtp_password', 'smtp_encryption',
        'mail_from_address', 'mail_from_name', 'mail_to_address', 'notify_on_contact',
        'auto_reply_enabled', 'auto_reply_subject', 'auto_reply_body',
        'instagram_access_token',
        'frontend_revalidate_url', 'frontend_revalidate_secret',
        'search_indexing', 'robots_disallow', 'robots_block_ai', 'robots_extra',
        'twitter_handle', 'pinterest_site_verification', 'yandex_site_verification',
    ];

    /** @var array<string, mixed> */
    public ?array $data = [];

    public function mount(): void
    {
        $values = collect(self::KEYS)->mapWithKeys(fn ($key) => [$key => Setting::get($key)])->all();
        // The saved password is never sent back to the browser; leaving the field empty keeps it.
        $values['smtp_password'] = null;
        // Like the SMTP password, the Instagram token is write-only here.
        $values['instagram_access_token'] = null;
        $values['search_indexing'] = (bool) $values['search_indexing'];
        $values['robots_disallow'] = is_array($values['robots_disallow']) ? $values['robots_disallow'] : Robots::DEFAULT_DISALLOW;
        $this->form->fill($values);
    }

    public function form(Schema $form): Schema
    {
        return $form
            ->schema([
                SchemaComponents\Tabs::make('Settings')->persistTabInQueryString()->tabs([
                    SchemaComponents\Tabs\Tab::make('SEO defaults')->icon('heroicon-o-magnifying-glass')->schema([
                        SchemaComponents\Grid::make(2)->schema([
                            Forms\Components\TextInput::make('site_name')->required()->helperText('Added after every page title: “About Us | Natural Wunderz”.'),
                            Forms\Components\TextInput::make('site_url')->label('Website URL')->url()->required()
                                ->helperText('Canonical URLs, the sitemap and share links use this.'),
                        ]),
                        SchemaComponents\Section::make('Fallback search & sharing tags')
                            ->description(new \Illuminate\Support\HtmlString('Used only where a page has none of its own. Each page sets its own under <strong>Pages → (page) → Page &amp; SEO</strong>; brands and categories under their own <strong>SEO</strong> tab.'))
                            ->schema([
                                Forms\Components\TextInput::make('site_title')->label('Fallback page title')->maxLength(150)
                                    ->helperText('For the home page (if it has no title of its own) and the 404 page.'),
                                Forms\Components\Textarea::make('site_description')->label('Fallback meta description')->rows(3)->maxLength(500)
                                    ->helperText('Also used as the company description in Google’s structured data.'),
                                Forms\Components\TextInput::make('site_keywords')->label('Keywords')->helperText('Comma-separated. Search engines mostly ignore these.'),
                                Fields::media('default_og_image', 'Fallback share image (1200 × 630)'),
                            ]),
                        SchemaComponents\Section::make('Favicon')
                            ->description('The little icon in the browser tab, bookmarks and search results. Leave empty to use the built-in icon.')
                            ->columns(2)
                            ->schema([
                                Fields::media('favicon', 'Favicon', 'icon')
                                    ->helperText('ICO, PNG or SVG, square — 48 × 48 or larger (a 512 × 512 PNG works everywhere).'),
                                Fields::media('apple_touch_icon', 'Home-screen icon (iPhone / Android)', 'icon')
                                    ->helperText('Optional: a 180 × 180 PNG with a solid background. Falls back to the favicon.'),
                            ]),
                    ]),
                    SchemaComponents\Tabs\Tab::make('Search engines')->icon('heroicon-o-document-magnifying-glass')->schema([
                        SchemaComponents\Section::make('Indexing')
                            ->description('Whether Google, Bing and other search engines may show the website in their results.')
                            ->schema([
                                Forms\Components\Toggle::make('search_indexing')
                                    ->label('Let search engines index the website')
                                    ->live()
                                    ->helperText(fn ($state) => $state
                                        ? new HtmlString('<strong>On:</strong> pages can appear in search results. robots.txt allows crawling (except the paths below) and lists the sitemap. A single page can still be hidden with its own “Search engines” setting (Pages → page → Page &amp; SEO).')
                                        : new HtmlString('<strong>Off:</strong> robots.txt keeps every crawler out and every page carries <code>noindex</code>. Pages already in Google drop out over the following weeks.')),
                            ]),
                        SchemaComponents\Section::make('robots.txt')
                            ->description(new HtmlString('Rules for crawlers, served at <code>/robots.txt</code>. Used only while indexing is on.'))
                            ->schema([
                                Forms\Components\TagsInput::make('robots_disallow')->label('Keep crawlers out of')
                                    ->placeholder('/api/')
                                    ->helperText('Paths that start with these are not crawled, e.g. /api/ (the form and cache endpoints), /thank-you. Press Enter after each.')
                                    ->reorderable(),
                                Forms\Components\Toggle::make('robots_block_ai')->label('Keep AI training crawlers out')
                                    ->helperText('Blocks crawlers that collect pages to train AI models (GPTBot, ClaudeBot, CCBot, Google-Extended…). Search engines and AI search answers are not affected.'),
                                Forms\Components\Textarea::make('robots_extra')->label('Extra rules (advanced)')->rows(4)
                                    ->placeholder("User-agent: AhrefsBot\nDisallow: /")
                                    ->helperText('Added to robots.txt exactly as written.'),
                                SchemaComponents\Text::make(fn () => new HtmlString(
                                    '<div style="font-size:12px;color:#6b7280;margin-bottom:4px">robots.txt as crawlers get it now (saved settings):</div>'
                                    .'<pre style="font-size:12px;line-height:1.5;padding:12px;border-radius:8px;background:rgba(0,0,0,.05);white-space:pre-wrap">'.e(Robots::build()).'</pre>'
                                )),
                            ]),
                        SchemaComponents\Section::make('Sitemap')
                            ->schema([
                                SchemaComponents\Text::make(fn () => new HtmlString(
                                    'Built automatically at <a href="'.e(rtrim((string) Setting::get('site_url', ''), '/')).'/sitemap.xml" target="_blank" style="text-decoration:underline">'
                                    .e(rtrim((string) Setting::get('site_url', ''), '/')).'/sitemap.xml</a> from every published page, brand and category. '
                                    .'Pages set to “noindex” and switched-off pages are left out. Submit this address once in Google Search Console and Bing Webmaster Tools.'
                                )),
                            ]),
                        SchemaComponents\Section::make('Search engine verification')
                            ->description('Proves to each search console that you own the site. Paste only the content="…" value of their meta tag.')
                            ->columns(2)->schema([
                            Forms\Components\TextInput::make('google_site_verification')->label('Google Search Console')
                                ->autocomplete(false)
                                ->placeholder('iovpXedxjvgPXgl6_27CWY_…')
                                ->helperText('Only the content="…" value of the google-site-verification meta tag.'),
                            Forms\Components\TextInput::make('bing_site_verification')->label('Bing Webmaster Tools')
                                ->autocomplete(false)
                                ->helperText('Only the content="…" value of the msvalidate.01 meta tag.'),
                            Forms\Components\TextInput::make('pinterest_site_verification')->label('Pinterest')
                                ->autocomplete(false)
                                ->helperText('Only the content="…" value of the p:domain_verify meta tag.'),
                            Forms\Components\TextInput::make('yandex_site_verification')->label('Yandex')
                                ->autocomplete(false)
                                ->helperText('Only the content="…" value of the yandex-verification meta tag.'),
                        ]),
                        SchemaComponents\Section::make('Sharing')->schema([
                            Forms\Components\TextInput::make('twitter_handle')->label('X (Twitter) account')->placeholder('@naturalwunderz')
                                ->helperText('Credited on link previews shared on X. Leave empty if there is no account.'),
                        ]),
                    ]),
                    SchemaComponents\Tabs\Tab::make('Company')->icon('heroicon-o-building-office')->schema([
                        SchemaComponents\Grid::make(2)->schema([
                            Forms\Components\TextInput::make('company_name')->label('Company name')->placeholder('Natural Wunderz'),
                            Forms\Components\TextInput::make('company_email')->email()->label('Public email')
                                ->helperText('Shown in the footer, on Contact and the legal pages.'),
                            Forms\Components\TextInput::make('company_phone')->label('Phone')->helperText('Leave empty to hide it.'),
                            Forms\Components\TextInput::make('company_location')->label('Location (short)')->placeholder('Southern California')
                                ->helperText('The “Location” card on the Contact page.'),
                            Forms\Components\Textarea::make('company_address')->label('Full address (optional)')->rows(2)
                                ->helperText('Used in Google’s structured data.'),
                            Forms\Components\TextInput::make('copyright')->label('Footer copyright line')
                                ->placeholder('© {year} Natural Wunderz. All Rights Reserved.')
                                ->helperText('{year} becomes the current year.'),
                        ]),
                    ]),
                    SchemaComponents\Tabs\Tab::make('Social')->icon('heroicon-o-share')->schema([
                        SchemaComponents\Text::make('Profiles with an address are shown in the header menu, the footer and on Contact; empty ones are hidden.')->color('gray'),
                        SchemaComponents\Grid::make(2)->schema([
                            Forms\Components\TextInput::make('social_instagram')->label('Instagram')->url(),
                            Forms\Components\TextInput::make('social_facebook')->label('Facebook')->url(),
                            Forms\Components\TextInput::make('social_tiktok')->label('TikTok')->url(),
                            Forms\Components\TextInput::make('social_linkedin')->label('LinkedIn')->url(),
                            Forms\Components\TextInput::make('social_youtube')->label('YouTube')->url(),
                            Forms\Components\TextInput::make('social_pinterest')->label('Pinterest')->url(),
                            Forms\Components\TextInput::make('social_x')->label('X / Twitter')->url(),
                        ]),
                    ]),
                    SchemaComponents\Tabs\Tab::make('Analytics')->icon('heroicon-o-chart-pie')->schema([
                        SchemaComponents\Text::make('Every tag here respects the cookie banner: analytics tags load only after a visitor accepts analytics cookies, ad pixels only after they accept marketing cookies (Google tags use Consent Mode v2). For any other tracking code use SEO → Scripts & tags.')->color('gray'),
                        SchemaComponents\Grid::make(2)->schema([
                            Forms\Components\TextInput::make('google_analytics_id')->label('Google Analytics 4 ID')->placeholder('G-XXXXXXXXXX')
                                ->regex('/^(G-[A-Z0-9]+)?$/'),
                            Forms\Components\TextInput::make('google_tag_manager_id')->label('Google Tag Manager ID')->placeholder('GTM-XXXXXXX')
                                ->regex('/^(GTM-[A-Z0-9]+)?$/'),
                            Forms\Components\TextInput::make('google_ads_id')->label('Google Ads ID')->placeholder('AW-123456789')
                                ->regex('/^(AW-[0-9]+)?$/')->helperText('Marketing cookies.'),
                            Forms\Components\TextInput::make('meta_pixel_id')->label('Meta (Facebook / Instagram) Pixel ID')->regex('/^\d*$/')->placeholder('123456789012345')
                                ->helperText('Marketing cookies.'),
                            Forms\Components\TextInput::make('tiktok_pixel_id')->label('TikTok Pixel ID')->regex('/^[A-Z0-9]*$/')->placeholder('C1234567890ABCDEFG')
                                ->helperText('Marketing cookies.'),
                        ]),
                    ]),
                    SchemaComponents\Tabs\Tab::make('Email')->icon('heroicon-o-envelope')->schema([
                        SchemaComponents\Section::make('Inquiry notifications')->schema([
                            Forms\Components\TextInput::make('mail_to_address')->label('Send new inquiries to')
                                ->helperText('One address, or several separated by commas. Empty: the public email.'),
                            Forms\Components\Toggle::make('notify_on_contact')->label('Email me every new inquiry'),
                        ]),
                        SchemaComponents\Section::make('Automatic reply to the visitor')->collapsible()->schema([
                            Forms\Components\Toggle::make('auto_reply_enabled')->label('Send a confirmation email to people who contact us'),
                            Forms\Components\TextInput::make('auto_reply_subject')->label('Subject')->placeholder('Thanks for contacting Natural Wunderz'),
                            Forms\Components\Textarea::make('auto_reply_body')->label('Message')->rows(6)
                                ->placeholder("Hi {name},\n\nThank you for reaching out about {interest}. Our team will get back to you within one business day.\n\nNatural Wunderz")
                                ->helperText('{name} and {interest} are filled in for you.'),
                        ]),
                        SchemaComponents\Section::make('SMTP account')->description('Gmail: smtp.gmail.com, port 587, TLS, and an App Password (not your normal password).')->schema([
                            SchemaComponents\Grid::make(2)->schema([
                                Forms\Components\TextInput::make('smtp_host')->label('Host')->placeholder('smtp.gmail.com'),
                                Forms\Components\TextInput::make('smtp_port')->label('Port')->numeric()->default(587),
                                Forms\Components\TextInput::make('smtp_username')->label('Username'),
                                Forms\Components\TextInput::make('smtp_password')->label('Password')->password()->revealable()
                                    ->helperText(fn () => Setting::get('smtp_password') ? 'Saved. Leave empty to keep it.' : null),
                                Forms\Components\Select::make('smtp_encryption')->label('Encryption')->native(false)
                                    ->options(['tls' => 'TLS (port 587)', 'ssl' => 'SSL (port 465)', '' => 'None']),
                                Forms\Components\TextInput::make('mail_from_name')->label('From name'),
                                Forms\Components\TextInput::make('mail_from_address')->label('From address')->email()->columnSpanFull(),
                            ]),
                        ]),
                    ]),
                    SchemaComponents\Tabs\Tab::make('Instagram')->icon('heroicon-o-camera')->schema([
                        SchemaComponents\Section::make('Home page feed')
                            ->description('The “Follow us on Instagram” grid shows your latest posts once a token is saved; until then it shows the built-in photos. The token stays on this server — the website never sees it.')
                            ->schema([
                                Forms\Components\TextInput::make('instagram_access_token')->label('Access token')->password()->revealable()
                                    ->helperText(fn () => Setting::get('instagram_access_token')
                                        ? 'Saved'.(Setting::get('instagram_token_refreshed_at') ? ' · last refreshed '.\Illuminate\Support\Carbon::parse(Setting::get('instagram_token_refreshed_at'))->diffForHumans() : '').'. Leave empty to keep it.'
                                        : 'A long-lived token from a Meta app using “Instagram API with Instagram Login” (Business or Creator account). It is refreshed automatically every week while the scheduler runs.'),
                            ]),
                    ]),
                    SchemaComponents\Tabs\Tab::make('Frontend')->icon('heroicon-o-globe-alt')->schema([
                        SchemaComponents\Section::make('Instant updates')
                            ->description('When set, every save here tells the website to refresh its cached pages right away. Without it the website picks up changes within five minutes.')
                            ->schema([
                                Forms\Components\TextInput::make('frontend_revalidate_url')->label('Revalidation URL')->url()
                                    ->placeholder('https://www.nw-brands.com/api/revalidate')
                                    ->helperText(function () {
                                        $last = \App\Support\ContentCache::lastPing();
                                        if (! $last) {
                                            return 'Use the address the website really answers on (with www. if the site redirects to it).';
                                        }

                                        return ($last['ok'] ? '✓ ' : '✗ ').'Last refresh '.\Illuminate\Support\Carbon::parse($last['at'])->diffForHumans().': '.$last['message'];
                                    }),
                                Forms\Components\TextInput::make('frontend_revalidate_secret')->label('Shared secret')->password()->revealable()
                                    ->helperText('Must match REVALIDATE_SECRET in the website’s environment.')
                                    ->suffixAction(\Filament\Actions\Action::make('generate')->icon('heroicon-o-key')->tooltip('Generate')
                                        ->action(fn (Forms\Components\TextInput $component) => $component->state(Str::random(40)))),
                            ]),
                    ]),
                ])->columnSpanFull(),
            ])
            ->statePath('data');
    }

    public function save(): void
    {
        $data = $this->form->getState();

        foreach (self::KEYS as $key) {
            if (in_array($key, ['smtp_password', 'instagram_access_token'], true) && blank($data[$key] ?? null)) {
                continue;
            }
            Setting::set($key, $data[$key] ?? null);
        }

        Notification::make()->title('Settings saved')->success()->send();
    }

    /** "Refresh website now": pings the website with the saved URL and secret and shows the answer. */
    public function refreshWebsite(): void
    {
        $result = \App\Support\ContentCache::pingFrontend();
        Notification::make()
            ->title($result['ok'] ? 'Website refreshed' : 'Website not refreshed')
            ->body($result['message'])
            ->{$result['ok'] ? 'success' : 'danger'}()
            ->send();
    }

    /** Sends a test message with the SMTP values currently in the form (saved or not). */
    public function testSmtp(): void
    {
        $state = $this->form->getState();
        $to = (string) (Auth::user()?->email ?? '');

        if (! Mailer::configure($state)) {
            Notification::make()->title('Fill in the SMTP host and username first.')->danger()->send();

            return;
        }

        try {
            Mail::raw('Your Natural Wunderz CMS can send email. New inquiries will arrive like this one.', fn ($message) => $message->to($to)->subject('SMTP test · Natural Wunderz CMS'));
            Notification::make()->title('Test email sent to '.$to)->body('Check spam if it doesn’t arrive in a minute.')->success()->send();
        } catch (Throwable $e) {
            Notification::make()->title('SMTP test failed')->body(Str::limit($e->getMessage(), 300))->danger()->send();
        }
    }
}
