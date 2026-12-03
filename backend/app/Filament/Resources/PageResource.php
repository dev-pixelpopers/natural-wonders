<?php

namespace App\Filament\Resources;

use App\Filament\Resources\PageResource\Pages;
use App\Filament\Support\ContentForm;
use App\Filament\Support\Fields;
use App\Models\Page;
use App\Models\PageSection;
use App\Models\Setting;
use Filament\Actions;
use Filament\Forms;
use Filament\Resources\Resource;
use Filament\Schemas\Components as SchemaComponents;
use Filament\Schemas\Schema;
use Filament\Tables;
use Filament\Tables\Table;

/**
 * The site's pages. Each page is edited on one screen: a "Page & SEO" tab,
 * then one tab per section of that page (Hero, Story, FAQ, …) in page order.
 *
 * Section fields are generated from each section's stored schema (see
 * ContentForm) and live in the form under `sections_content.{key}`, with
 * `sections_visible.{key}` for the "show this section" switch. EditPage
 * loads them from and saves them back to the page_sections table.
 *
 * "Shared sections" is not a page of its own: it holds the blocks that
 * appear on several pages (the contact panel and form, reviews heading,
 * retailers, "Why work with us", capabilities, process steps, FAQ…).
 *
 * Every page maps to a route the website already has, so pages are edited
 * here, never created or deleted.
 */
class PageResource extends Resource
{
    protected static ?string $model = Page::class;

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-document-text';

    protected static string|\UnitEnum|null $navigationGroup = 'Content';

    protected static ?int $navigationSort = 1;

    protected static ?string $recordTitleAttribute = 'title';

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            SchemaComponents\Tabs::make('Page')
                ->vertical()
                ->persistTabInQueryString()
                ->tabs(fn (?Page $record): array => [
                    ...($record?->slug === 'shared' ? [] : [self::pageTab($record)]),
                    ...($record?->sections ?? collect())->map(fn (PageSection $section) => self::sectionTab($section))->all(),
                ])
                ->columnSpanFull(),
        ]);
    }

    private static function pageTab(?Page $record): SchemaComponents\Tabs\Tab
    {
        $isHome = $record?->slug === 'home';

        return SchemaComponents\Tabs\Tab::make('Page & SEO')
            ->icon('heroicon-o-cog-6-tooth')
            ->schema([
                SchemaComponents\Grid::make(3)->schema([
                    Forms\Components\TextInput::make('title')->required()->maxLength(255)
                        ->helperText('The page’s name in the admin, menus and breadcrumbs.'),
                    Forms\Components\TextInput::make('slug')
                        ->label('Address')
                        ->prefix('/')
                        ->formatStateUsing(fn (?string $state) => $state === 'home' ? '' : $state)
                        ->disabled()
                        ->dehydrated(false)
                        ->helperText('Matches a page on the website, so it can’t be changed here. To move a page, add a redirect under SEO → Redirects.'),
                    Forms\Components\Toggle::make('is_published')->label('Published')->default(true)->inline(false)
                        ->helperText('Off: the page shows “not found” and leaves the menus and sitemap.')
                        ->disabled($isHome),
                ]),
                SchemaComponents\Section::make('Navigation')
                    ->description('Where links to this page appear. Arrange the menus under Settings → Navigation.')
                    ->columns(4)
                    ->schema([
                        Forms\Components\Toggle::make('nav_in_main')->label('Header menu')->inline(false),
                        Forms\Components\Toggle::make('nav_in_footer_1')->label('Footer · column 1')->inline(false),
                        Forms\Components\Toggle::make('nav_in_footer_2')->label('Footer · column 2')->inline(false),
                        Forms\Components\TextInput::make('nav_label')->label('Link text (optional)')->placeholder('The page’s title')->maxLength(60),
                    ]),
                Fields::seo()->description($isHome
                    ? 'The home page’s own tags — what Google shows for the site’s main address. Leave a field empty to use Site settings → SEO defaults.'
                    : 'This page’s own tags. Leave a field empty to use the built-in text for this page.'),
                SchemaComponents\Section::make('Indexing')->collapsed()->schema([
                    Forms\Components\TextInput::make('seo_keywords')->label('Meta keywords')->helperText('Comma-separated. Search engines mostly ignore these.'),
                    Forms\Components\Select::make('robots')->options([
                        'index, follow' => 'Index, follow (recommended)',
                        'noindex, follow' => 'No index, follow (keeps it out of Google and the sitemap)',
                        'index, nofollow' => 'Index, no follow',
                        'noindex, nofollow' => 'No index, no follow',
                    ])->default('index, follow')->native(false),
                ]),
            ]);
    }

    private static function sectionTab(PageSection $section): SchemaComponents\Tabs\Tab
    {
        $fields = $section->schema['fields'] ?? ContentForm::infer($section->content ?? [])['fields'] ?? [];
        $locked = self::isLocked($section);

        return SchemaComponents\Tabs\Tab::make($section->label)
            ->key('section-'.$section->key)
            ->icon($section->is_published ? 'heroicon-o-eye' : 'heroicon-o-eye-slash')
            ->schema([
                Forms\Components\Toggle::make("sections_visible.{$section->key}")
                    ->label('Show this section on the website')
                    ->disabled($locked)
                    ->helperText($locked
                        ? 'Other parts of the site depend on this content, so it is always on. Its text is fully editable below.'
                        : 'Off hides the section everywhere it appears.'),
                ...($fields === [] ? [SchemaComponents\Text::make(self::sharedHint($section))->color('gray')] : []),
                SchemaComponents\Grid::make(2)->schema(ContentForm::components($fields, "sections_content.{$section->key}")),
            ]);
    }

    /** What a page's on/off-only section shows, and where its content is edited. */
    private static function sharedHint(PageSection $section): string
    {
        return match ($section->key) {
            'testimonials' => 'Shows the customer reviews (Content → Reviews) with the heading from Pages → Shared sections → Reviews heading. Switch it off to hide it on this page only.',
            'contact' => 'Shows the contact panel with its shared text (Pages → Shared sections → Contact panel). Switch it off to hide it on this page only.',
            'explorer' => 'Shows the capabilities from Pages → Shared sections → Capabilities. Switch it off to hide it on this page only.',
            default => "Its content is edited under Pages → Shared sections → {$section->label}. Switch it off to hide it on this page only.",
        };
    }

    /** Sections other content depends on (a page's hero, the contact form's choices, legal text) can't be hidden. */
    private static function isLocked(PageSection $section): bool
    {
        return in_array($section->key, ['hero', 'contact_form', 'content'], true);
    }

    public static function table(Table $table): Table
    {
        $site = rtrim((string) Setting::get('site_url', 'https://www.naturalwunderz.com'), '/');

        return $table
            ->columns([
                Tables\Columns\TextColumn::make('title')->searchable()->weight('bold')
                    ->description(fn (Page $record) => $record->slug === 'shared' ? 'Blocks used on several pages' : null),
                Tables\Columns\TextColumn::make('slug')->label('Address')->badge()->color('gray')
                    ->formatStateUsing(fn (string $state) => match ($state) { 'home' => '/', 'shared' => '—', default => '/'.$state }),
                Tables\Columns\TextColumn::make('sections_count')->counts('sections')->label('Sections'),
                Tables\Columns\ToggleColumn::make('is_published')->label('Published')
                    ->tooltip('Off hides the page and its menu links on the website.')
                    ->disabled(fn (Page $record) => in_array($record->slug, ['home', 'shared'], true)),
                Tables\Columns\TextColumn::make('updated_at')->since()->label('Updated')->sortable(),
            ])
            ->recordActions([
                Actions\Action::make('view')->label('View')->icon('heroicon-o-arrow-top-right-on-square')->color('gray')
                    ->hidden(fn (Page $record) => $record->slug === 'shared')
                    ->url(fn (Page $record) => $site.($record->slug === 'home' ? '/' : '/'.$record->slug), shouldOpenInNewTab: true),
                Actions\EditAction::make(),
            ])
            ->defaultSort('sort_order')
            ->paginated(false);
    }

    public static function canCreate(): bool
    {
        return false;
    }

    public static function canDelete($record): bool
    {
        return false;
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListPages::route('/'),
            'edit' => Pages\EditPage::route('/{record}/edit'),
        ];
    }
}
