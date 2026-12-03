<?php

namespace App\Filament\Resources;

use App\Filament\Resources\ProductResource\Pages;
use App\Filament\Support\Fields;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use Filament\Actions;
use Filament\Forms;
use Filament\Resources\Resource;
use Filament\Schemas\Components as SchemaComponents;
use Filament\Schemas\Schema;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Support\Str;

/** The product catalogue shown on category pages and brand pages. */
class ProductResource extends Resource
{
    protected static ?string $model = Product::class;

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-shopping-bag';

    protected static string|\UnitEnum|null $navigationGroup = 'Content';

    protected static ?int $navigationSort = 4;

    protected static ?string $recordTitleAttribute = 'name';

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            SchemaComponents\Section::make()->columns(2)->schema([
                Forms\Components\TextInput::make('name')->required()->maxLength(200)->live(onBlur: true)
                    ->afterStateUpdated(function ($state, \Filament\Schemas\Components\Utilities\Set $set, \Filament\Schemas\Components\Utilities\Get $get, ?Product $record) {
                        if (! $record && blank($get('code'))) {
                            $set('code', Str::slug((string) $state));
                        }
                    }),
                Forms\Components\TextInput::make('code')->label('Product ID')->required()->maxLength(120)
                    ->unique(ignoreRecord: true)->alphaDash()
                    ->helperText('A unique short code, e.g. nw-eb-guava.'),
                Forms\Components\Textarea::make('summary')->rows(2)->columnSpanFull()
                    ->helperText('12–16 words for the product card.'),
                Forms\Components\Select::make('brand_slug')->label('Brand')->required()->native(false)
                    ->options(fn () => Brand::ordered()->pluck('name', 'slug')->all()),
                Forms\Components\TextInput::make('brand')->label('Brand name on the card')
                    ->helperText('Empty: the brand’s name. Use it for a sub-line, e.g. “Natural Wunderz Men”.'),
                Forms\Components\Select::make('category_slug')->label('Category')->required()->native(false)
                    ->options(fn () => Category::ordered()->pluck('title', 'slug')->all()),
                Forms\Components\TextInput::make('sub_category')->label('Sub-category / line')
                    ->datalist(fn () => Product::query()->distinct()->orderBy('sub_category')->pluck('sub_category')->filter()->all())
                    ->helperText('Products are grouped by this on category pages, e.g. “Exfoliating Wash”.'),
                Forms\Components\TextInput::make('size')->placeholder('32 fl oz (946 ml)'),
                Forms\Components\TextInput::make('scent')->columnSpanFull(),
                Forms\Components\TagsInput::make('highlights')->reorderable()->columnSpanFull()
                    ->placeholder('Sulfate & Paraben Free'),
                Fields::media('image', 'Product photo')->required()->columnSpanFull(),
                Forms\Components\Toggle::make('featured')->helperText('Featured products are shown first.'),
                Forms\Components\Toggle::make('is_published')->label('Published')->default(true),
            ]),
        ])->columns(1);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\ImageColumn::make('image')->label('')->getStateUsing(fn (Product $r) => \App\Support\Media::absolute($r->image)),
                Tables\Columns\TextColumn::make('name')->searchable()->weight('bold')->description(fn (Product $r) => $r->sub_category),
                Tables\Columns\TextColumn::make('brand')->sortable()->searchable(),
                Tables\Columns\TextColumn::make('category_slug')->label('Category')->badge()->color('gray')
                    ->formatStateUsing(fn ($state) => Category::where('slug', $state)->value('title') ?? $state),
                Tables\Columns\IconColumn::make('featured')->boolean(),
                Tables\Columns\ToggleColumn::make('is_published')->label('Published'),
            ])
            ->filters([
                Tables\Filters\SelectFilter::make('category_slug')->label('Category')->options(fn () => Category::ordered()->pluck('title', 'slug')->all()),
                Tables\Filters\SelectFilter::make('brand_slug')->label('Brand')->options(fn () => Brand::ordered()->pluck('name', 'slug')->all()),
                Tables\Filters\TernaryFilter::make('featured'),
            ])
            ->recordActions([
                Actions\ReplicateAction::make()->label('Duplicate')->icon('heroicon-o-document-duplicate')
                    ->mutateRecordDataUsing(fn (array $data) => ['name' => $data['name'].' (copy)', 'code' => $data['code'].'-copy-'.Str::lower(Str::random(4)), 'is_published' => false] + $data),
                Actions\EditAction::make(),
            ])
            ->toolbarActions([Actions\BulkActionGroup::make([Actions\DeleteBulkAction::make()])])
            ->reorderable('sort_order')
            ->defaultSort('sort_order')
            ->paginated([25, 50, 100, 'all']);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListProducts::route('/'),
            'create' => Pages\CreateProduct::route('/create'),
            'edit' => Pages\EditProduct::route('/{record}/edit'),
        ];
    }
}
