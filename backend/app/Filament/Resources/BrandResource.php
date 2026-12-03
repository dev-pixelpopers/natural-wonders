<?php

namespace App\Filament\Resources;

use App\Filament\Resources\BrandResource\Pages;
use App\Filament\Support\Fields;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Setting;
use Filament\Actions;
use Filament\Forms;
use Filament\Resources\Resource;
use Filament\Schemas\Components as SchemaComponents;
use Filament\Schemas\Schema;
use Filament\Tables;
use Filament\Tables\Table;

/**
 * Our Brands: the card on the home page and /brands, and each brand's own
 * page at /brands/{slug}.
 */
class BrandResource extends Resource
{
    protected static ?string $model = Brand::class;

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-sparkles';

    protected static string|\UnitEnum|null $navigationGroup = 'Content';

    protected static ?int $navigationSort = 2;

    protected static ?string $recordTitleAttribute = 'name';

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            SchemaComponents\Tabs::make('Brand')->persistTabInQueryString()->columnSpanFull()->tabs([
                SchemaComponents\Tabs\Tab::make('Card')->icon('heroicon-o-rectangle-stack')->schema([
                    SchemaComponents\Grid::make(3)->schema([
                        Forms\Components\TextInput::make('name')->required()->maxLength(120),
                        Fields::slug('slug', '/brands/'),
                        Forms\Components\Toggle::make('is_published')->label('Published')->default(true)->inline(false)
                            ->helperText('Off hides the brand everywhere, and its page shows “not found”.'),
                    ]),
                    Forms\Components\TagsInput::make('title_lines')->label('Title lines')
                        ->helperText('How the name breaks over lines on the cards, e.g. “Natural” · “Wunderz”. Empty: the name on one line.')
                        ->reorderable(),
                    Forms\Components\Textarea::make('description')->rows(3)->required()
                        ->helperText('The short description on the home page card and the brand card on /brands.'),
                    SchemaComponents\Grid::make(3)->schema([
                        Forms\Components\TextInput::make('photo_position')->label('Photo focal point (home cards)')->placeholder('50% 50%')
                            ->helperText('Which part of the photo stays in view on the tall home page card.'),
                        Forms\Components\TextInput::make('description_width')->label('Text width on the /brands card (px)')->numeric()->default(400),
                        Forms\Components\TextInput::make('shadow')->label('Card shadow (CSS)')->placeholder('0 4px 250px rgba(0,0,0,0.54)'),
                    ]),
                    Forms\Components\Repeater::make('layers')->label('Card photos')
                        ->helperText('The photo(s) on the card, bottom to top. The last one is also the home page card photo. Positions are in pixels inside the 1023 × 558 card.')
                        ->schema([
                            Fields::media('src', 'Photo')->required()->columnSpanFull(),
                            Forms\Components\TextInput::make('left')->numeric()->default(0)->required(),
                            Forms\Components\TextInput::make('top')->numeric()->default(0)->required(),
                            Forms\Components\TextInput::make('width')->numeric()->default(1023)->required(),
                            Forms\Components\TextInput::make('height')->numeric()->default(558)->required(),
                            Forms\Components\TextInput::make('rotate')->label('Rotate (°)')->numeric(),
                            Forms\Components\Toggle::make('flipX')->label('Mirror')->inline(false),
                        ])
                        ->columns(6)->reorderable()->collapsible()->defaultItems(1)->minItems(1)
                        ->itemLabel(fn (array $state) => isset($state['src']) ? basename((string) $state['src']) : null),
                ]),
                SchemaComponents\Tabs\Tab::make('Brand page')->icon('heroicon-o-document-text')->schema([
                    Forms\Components\Toggle::make('has_page')->label('Has its own page at /brands/{slug}')->default(true)
                        ->helperText('Off: the brand still shows on cards, without a link to a page of its own.'),
                    Forms\Components\TextInput::make('tagline')->maxLength(200),
                    Forms\Components\Textarea::make('intro')->rows(3)->helperText('Under the brand name at the top of its page, and on /brands.'),
                    Fields::media('hero_image', 'Wide hero photo')->columnSpanFull(),
                    Forms\Components\Repeater::make('story')->label('Story paragraphs')
                        ->simple(Forms\Components\Textarea::make('value')->rows(4)->required())
                        ->reorderable()->addActionLabel('Add paragraph'),
                    Forms\Components\CheckboxList::make('categories')->label('Categories this brand covers')
                        ->options(fn () => Category::ordered()->pluck('title', 'title')->all())
                        ->columns(3)
                        ->helperText('Shown as chips, and links the brand from those categories on /products.'),
                    Forms\Components\Repeater::make('highlights')
                        ->schema([
                            Forms\Components\TextInput::make('title')->required(),
                            Forms\Components\Textarea::make('body')->rows(2)->required(),
                        ])
                        ->columns(2)->reorderable()->collapsible()
                        ->itemLabel(fn (array $state) => $state['title'] ?? null),
                    Forms\Components\Repeater::make('gallery')
                        ->schema([
                            Fields::media('src', 'Photo')->required(),
                            Forms\Components\TextInput::make('alt')->label('Alt text')->required()
                                ->helperText('Describe the photo for screen readers and search engines.'),
                        ])
                        ->columns(2)->reorderable()->collapsible()
                        ->itemLabel(fn (array $state) => $state['alt'] ?? null),
                ]),
                SchemaComponents\Tabs\Tab::make('SEO')->icon('heroicon-o-magnifying-glass')->schema([
                    Fields::seo()->description('Leave empty to use “{name} – Our Brands” and the card description.'),
                ]),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        $site = rtrim((string) Setting::get('site_url', 'https://www.naturalwunderz.com'), '/');

        return $table
            ->columns([
                Tables\Columns\ImageColumn::make('hero_image')->label('')->getStateUsing(fn (Brand $r) => \App\Support\Media::absolute($r->hero_image ?: ($r->layers[0]['src'] ?? null)))->square(),
                Tables\Columns\TextColumn::make('name')->searchable()->weight('bold')->description(fn (Brand $r) => $r->tagline),
                Tables\Columns\TextColumn::make('slug')->label('Address')->badge()->color('gray')->formatStateUsing(fn ($state) => '/brands/'.$state),
                Tables\Columns\ToggleColumn::make('is_published')->label('Published'),
                Tables\Columns\TextColumn::make('updated_at')->since()->label('Updated')->toggleable(),
            ])
            ->recordActions([
                Actions\Action::make('view')->label('View')->icon('heroicon-o-arrow-top-right-on-square')->color('gray')
                    ->visible(fn (Brand $r) => $r->has_page)
                    ->url(fn (Brand $r) => $site.'/brands/'.$r->slug, shouldOpenInNewTab: true),
                Actions\EditAction::make(),
            ])
            ->toolbarActions([Actions\BulkActionGroup::make([Actions\DeleteBulkAction::make()])])
            ->reorderable('sort_order')
            ->defaultSort('sort_order')
            ->paginated(false);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListBrands::route('/'),
            'create' => Pages\CreateBrand::route('/create'),
            'edit' => Pages\EditBrand::route('/{record}/edit'),
        ];
    }
}
