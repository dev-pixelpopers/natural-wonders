<?php

namespace App\Filament\Resources;

use App\Filament\Resources\TestimonialResource\Pages;
use App\Filament\Support\Fields;
use App\Models\Testimonial;
use Filament\Actions;
use Filament\Forms;
use Filament\Resources\Resource;
use Filament\Schemas\Components as SchemaComponents;
use Filament\Schemas\Schema;
use Filament\Tables;
use Filament\Tables\Table;

/** Customer reviews in the “What people are saying” slider (Home, Products, Categories). */
class TestimonialResource extends Resource
{
    protected static ?string $model = Testimonial::class;

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-chat-bubble-left-right';

    protected static string|\UnitEnum|null $navigationGroup = 'Content';

    protected static ?string $navigationLabel = 'Reviews';

    protected static ?string $modelLabel = 'review';

    protected static ?int $navigationSort = 5;

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            SchemaComponents\Section::make('Review')->columns(2)->schema([
                Forms\Components\TextInput::make('quote')->label('Headline')->required()->maxLength(255)->columnSpanFull(),
                Forms\Components\Textarea::make('body')->label('Full review')->rows(3)->columnSpanFull(),
                Forms\Components\TextInput::make('author'),
                Forms\Components\TextInput::make('rating')->default('5.0')->maxLength(5),
                Forms\Components\TextInput::make('badge')->placeholder('Top Reviewer'),
                Forms\Components\TextInput::make('source')->placeholder('Walmart Verified Purchase'),
                Forms\Components\TextInput::make('date')->placeholder('Nov 15, 2026'),
                Forms\Components\TextInput::make('product')->placeholder('Natural Wunderz Aloe & Cucumber Body Wash'),
                Forms\Components\Toggle::make('is_published')->label('Shown')->default(true),
            ]),
            SchemaComponents\Section::make('Product photo')->columns(2)->schema([
                Fields::media('image', 'Product photo')->required()->columnSpanFull(),
                Forms\Components\TextInput::make('image_alt')->label('Alt text')->required()->columnSpanFull(),
                Forms\Components\TextInput::make('tilt')->label('Card tilt (°)')->numeric()->default(0),
                Forms\Components\TextInput::make('product_tilt')->label('Product tilt (°)')->numeric(),
            ]),
            SchemaComponents\Section::make('Layout fine-tuning')->collapsed()->columns(4)->schema([
                Forms\Components\TextInput::make('frame.width')->label('Frame width')->numeric()->default(260),
                Forms\Components\TextInput::make('frame.height')->label('Frame height')->numeric()->default(680),
                Forms\Components\TextInput::make('frame.radius')->label('Frame radius')->numeric()->default(57),
                Forms\Components\Placeholder::make('px')->hiddenLabel()->content('Pixels, as in Figma.'),
                Forms\Components\TextInput::make('crop.left')->label('Photo left')->default('0%'),
                Forms\Components\TextInput::make('crop.top')->label('Photo top')->default('0%'),
                Forms\Components\TextInput::make('crop.width')->label('Photo width')->default('100%'),
                Forms\Components\TextInput::make('crop.height')->label('Photo height')->default('100%'),
                Forms\Components\TextInput::make('quote_at.x')->label('Quote mark x')->numeric()->default(100),
                Forms\Components\TextInput::make('quote_at.y')->label('Quote mark y')->numeric()->default(40),
            ]),
        ])->columns(1);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('quote')->label('Headline')->limit(70)->wrap()->searchable()->weight('bold')
                    ->description(fn (Testimonial $r) => $r->product),
                Tables\Columns\TextColumn::make('author')->description(fn (Testimonial $r) => $r->source)->searchable(),
                Tables\Columns\TextColumn::make('rating')->badge()->color('success'),
                Tables\Columns\ToggleColumn::make('is_published')->label('Shown'),
            ])
            ->recordActions([Actions\EditAction::make()])
            ->toolbarActions([Actions\BulkActionGroup::make([Actions\DeleteBulkAction::make()])])
            ->reorderable('sort_order')
            ->defaultSort('sort_order')
            ->paginated(false);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListTestimonials::route('/'),
            'create' => Pages\CreateTestimonial::route('/create'),
            'edit' => Pages\EditTestimonial::route('/{record}/edit'),
        ];
    }
}
