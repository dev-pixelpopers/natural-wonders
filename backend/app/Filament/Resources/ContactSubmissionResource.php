<?php

namespace App\Filament\Resources;

use App\Filament\Resources\ContactSubmissionResource\Pages;
use App\Models\ContactSubmission;
use Filament\Actions;
use Filament\Infolists;
use Filament\Resources\Resource;
use Filament\Schemas\Components as SchemaComponents;
use Filament\Schemas\Schema;
use Filament\Tables;
use Filament\Tables\Table;

/** Inquiries from the website's contact form. */
class ContactSubmissionResource extends Resource
{
    protected static ?string $model = ContactSubmission::class;

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-inbox-arrow-down';

    protected static string|\UnitEnum|null $navigationGroup = 'Inbox';

    protected static ?string $navigationLabel = 'Inquiries';

    protected static ?string $modelLabel = 'inquiry';

    protected static ?string $pluralModelLabel = 'inquiries';

    protected static ?int $navigationSort = 1;

    public static function getNavigationBadge(): ?string
    {
        $new = ContactSubmission::where('status', 'new')->count();

        return $new > 0 ? (string) $new : null;
    }

    public static function getNavigationBadgeColor(): ?string
    {
        return 'warning';
    }

    public static function infolist(Schema $schema): Schema
    {
        return $schema->components([
            SchemaComponents\Section::make('From')->columns(2)->schema([
                Infolists\Components\TextEntry::make('name'),
                Infolists\Components\TextEntry::make('email')->copyable()->url(fn (ContactSubmission $record) => 'mailto:'.$record->email),
                Infolists\Components\TextEntry::make('phone')->copyable()->placeholder('—')
                    ->url(fn (ContactSubmission $record) => $record->phone ? 'tel:'.preg_replace('/[^\d+]/', '', $record->phone) : null),
                Infolists\Components\TextEntry::make('company')->placeholder('—'),
            ]),
            SchemaComponents\Section::make('Inquiry')->columns(2)->schema([
                Infolists\Components\TextEntry::make('interest')->label('Area of interest')->badge()
                    ->formatStateUsing(fn (ContactSubmission $record) => $record->interestLabel()),
                Infolists\Components\TextEntry::make('status')->badge()->formatStateUsing(fn ($state) => ContactSubmission::STATUSES[$state] ?? $state),
                Infolists\Components\TextEntry::make('message')->columnSpanFull()->prose()->placeholder('—'),
                Infolists\Components\TextEntry::make('notes')->label('Internal notes')->columnSpanFull()->placeholder('—'),
            ]),
            SchemaComponents\Section::make('Meta')->columns(4)->collapsed()->schema([
                Infolists\Components\TextEntry::make('created_at')->dateTime()->label('Received'),
                Infolists\Components\TextEntry::make('page')->label('Sent from')->placeholder('—'),
                Infolists\Components\TextEntry::make('ip_address')->label('IP'),
                Infolists\Components\TextEntry::make('user_agent')->label('Browser')->limit(60),
            ]),
        ])->columns(1);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('name')->searchable()->weight('bold')->description(fn (ContactSubmission $record) => $record->email.($record->phone ? ' · '.$record->phone : '')),
                Tables\Columns\TextColumn::make('interest')->label('Interest')->badge()
                    ->formatStateUsing(fn (ContactSubmission $record) => $record->interestLabel()),
                Tables\Columns\TextColumn::make('message')->limit(60)->wrap()->toggleable()->searchable(),
                Tables\Columns\TextColumn::make('company')->searchable()->toggleable(isToggledHiddenByDefault: true),
                Tables\Columns\SelectColumn::make('status')->options(ContactSubmission::STATUSES)->selectablePlaceholder(false),
                Tables\Columns\TextColumn::make('created_at')->since()->label('Received')->sortable(),
            ])
            ->filters([
                Tables\Filters\SelectFilter::make('status')->options(ContactSubmission::STATUSES),
                Tables\Filters\SelectFilter::make('interest')->label('Interest')->options(fn () => \App\Support\Interests::options()),
            ])
            ->recordActions([
                Actions\ViewAction::make(),
                Actions\Action::make('reply')->icon('heroicon-o-envelope')->color('gray')
                    ->url(fn (ContactSubmission $record) => 'mailto:'.$record->email.'?subject='.rawurlencode('Re: your inquiry to Natural Wunderz')),
            ])
            ->headerActions([
                Actions\Action::make('export')->label('Export CSV')->icon('heroicon-o-arrow-down-tray')->color('gray')
                    ->action(fn () => response()->streamDownload(function (): void {
                        $out = fopen('php://output', 'w');
                        fputcsv($out, ['received', 'name', 'email', 'phone', 'company', 'interest', 'message', 'status', 'page']);
                        ContactSubmission::orderByDesc('created_at')->each(fn (ContactSubmission $s) => fputcsv($out, [
                            $s->created_at?->toDateTimeString(), $s->name, $s->email, $s->phone, $s->company, $s->interestLabel(), $s->message, $s->status, $s->page,
                        ]));
                        fclose($out);
                    }, 'inquiries-'.now()->format('Y-m-d').'.csv', ['Content-Type' => 'text/csv'])),
            ])
            ->toolbarActions([Actions\BulkActionGroup::make([
                Actions\BulkAction::make('markSpam')->label('Mark as spam')->icon('heroicon-o-no-symbol')
                    ->action(fn ($records) => $records->each->update(['status' => 'spam'])),
                Actions\DeleteBulkAction::make(),
            ])])
            ->defaultSort('created_at', 'desc');
    }

    public static function canCreate(): bool
    {
        return false;
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListContactSubmissions::route('/'),
            'view' => Pages\ViewContactSubmission::route('/{record}'),
        ];
    }
}
