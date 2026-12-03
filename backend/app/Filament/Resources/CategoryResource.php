<?php

namespace App\Filament\Resources;

use App\Filament\Resources\CategoryResource\Pages;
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
 * Product categories: the home page slider card, the /products and
 * /categories rows, and each category's page at /categories/{slug}.
 */
class CategoryResource extends Resource
{
    protected static ?string $model = Category::class;

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-squares-2x2';

    protected static string|\UnitEnum|null $navigationGroup = 'Content';

    protected static ?int $navigationSort = 3;

    protected static ?string $navigationLabel = 'Categories';

    protected static ?string $recordTitleAttribute = 'title';

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            SchemaComponents\Tabs::make('Category')->persistTabInQueryString()->columnSpanFull()->tabs([
                SchemaComponents\Tabs\Tab::make('Category')->icon('heroicon-o-squares-2x2')->schema([
                    SchemaComponents\Grid::make(3)->schema([
                        Forms\Components\TextInput::make('title')->required()->maxLength(120),
                        Fields::slug('slug', '/categories/'),
                        Forms\Components\Toggle::make('is_published')->label('Published')->default(true)->inline(false),
                    ]),
                    Forms\Components\Textarea::make('description')->rows(3)->required(),
                    Fields::media('image', 'Category photo')->required()->columnSpanFull(),
                    Forms\Components\TagsInput::make('product_types')->label('Product types (on /products)')->reorderable()
                        ->placeholder('Body washes')->helperText('The bullet list next to the category on the Products page.'),
                    SchemaComponents\Section::make('Layout fine-tuning')->collapsed()->columns(5)->schema([
                        Forms\Components\TextInput::make('description_width')->label('Text width (px)')->numeric()->default(266),
                        Forms\Components\TextInput::make('crop.left')->label('Photo left')->default('0%'),
                        Forms\Components\TextInput::make('crop.top')->label('Photo top')->default('0%'),
                        Forms\Components\TextInput::make('crop.width')->label('Photo width')->default('100%'),
                        Forms\Components\TextInput::make('crop.height')->label('Photo height')->default('100%'),
                    ]),
                ]),
                SchemaComponents\Tabs\Tab::make('Spotlight')->icon('heroicon-o-star')->schema([
                    SchemaComponents\Text::make('The featured block at the top of the category’s page. Leave the title empty for no spotlight.')->color('gray'),
                    SchemaComponents\Grid::make(2)->schema([
                        Forms\Components\TextInput::make('spotlight.title')->label('Title'),
                        Forms\Components\TextInput::make('spotlight.subtitle')->label('Subtitle'),
                        Forms\Components\Textarea::make('spotlight.description')->label('Description')->rows(3)->columnSpanFull(),
                        Forms\Components\Select::make('spotlight.brandSlug')->label('Brand')
                            ->options(fn () => Brand::ordered()->pluck('name', 'slug')->all())
                            ->live()
                            ->afterStateUpdated(fn ($state, \Filament\Schemas\Components\Utilities\Set $set) => $set('spotlight.brand', Brand::where('slug', $state)->value('name'))),
                        Forms\Components\Hidden::make('spotlight.brand'),
                        Fields::media('spotlight.presentationImage', 'Presentation image'),
                        Forms\Components\TagsInput::make('spotlight.keyBenefits')->label('Key benefits')->reorderable()->columnSpanFull(),
                    ]),
                ]),
                SchemaComponents\Tabs\Tab::make('SEO')->icon('heroicon-o-magnifying-glass')->schema([
                    Fields::seo()->description('Leave empty to use the category title and description.'),
                ]),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        $site = rtrim((string) Setting::get('site_url', 'https://www.naturalwunderz.com'), '/');

        return $table
            ->columns([
                Tables\Columns\ImageColumn::make('image')->label('')->getStateUsing(fn (Category $r) => \App\Support\Media::absolute($r->image))->square(),
                Tables\Columns\TextColumn::make('title')->searchable()->weight('bold')->description(fn (Category $r) => \Illuminate\Support\Str::limit((string) $r->description, 80)),
                Tables\Columns\TextColumn::make('products_count')->label('Products')
                    ->getStateUsing(fn (Category $r) => \App\Models\Product::where('category_slug', $r->slug)->count()),
                Tables\Columns\ToggleColumn::make('is_published')->label('Published'),
            ])
            ->recordActions([
                Actions\Action::make('view')->label('View')->icon('heroicon-o-arrow-top-right-on-square')->color('gray')
                    ->url(fn (Category $r) => $site.'/categories/'.$r->slug, shouldOpenInNewTab: true),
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
            'index' => Pages\ListCategories::route('/'),
            'create' => Pages\CreateCategory::route('/create'),
            'edit' => Pages\EditCategory::route('/{record}/edit'),
        ];
    }
}
