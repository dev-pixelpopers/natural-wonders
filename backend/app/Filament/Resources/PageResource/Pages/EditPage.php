<?php

namespace App\Filament\Resources\PageResource\Pages;

use App\Filament\Resources\PageResource;
use App\Models\Page;
use App\Models\Setting;
use App\Support\Navigation;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

/**
 * Edits a page and all of its sections at once: each section's copy is a tab
 * (see PageResource), loaded from and saved back to page_sections.
 */
class EditPage extends EditRecord
{
    protected static string $resource = PageResource::class;

    private const NAV = ['nav_in_main' => 'nav_main', 'nav_in_footer_1' => 'nav_footer_1', 'nav_in_footer_2' => 'nav_footer_2'];

    protected function getHeaderActions(): array
    {
        /** @var Page $page */
        $page = $this->record;
        $site = rtrim((string) Setting::get('site_url', 'https://www.naturalwunderz.com'), '/');

        return [
            Actions\Action::make('view')->label('View page')->icon('heroicon-o-arrow-top-right-on-square')->color('gray')
                ->visible($page->slug !== 'shared')
                ->url($site.($page->slug === 'home' ? '/' : '/'.$page->slug), shouldOpenInNewTab: true),
        ];
    }

    protected function mutateFormDataBeforeFill(array $data): array
    {
        $sections = $this->record->sections;
        $data['sections_content'] = $sections->mapWithKeys(fn ($s) => [$s->key => $s->content ?? []])->all();
        $data['sections_visible'] = $sections->mapWithKeys(fn ($s) => [$s->key => $s->is_published])->all();
        foreach (self::NAV as $field => $menu) {
            $data[$field] = Navigation::contains($menu, $this->record->slug);
        }
        $data['nav_label'] = collect(Navigation::items('nav_main'))->firstWhere('page', $this->record->slug)['label'] ?? null;

        return $data;
    }

    /** @param  Page  $record */
    protected function handleRecordUpdate(Model $record, array $data): Model
    {
        $content = $data['sections_content'] ?? [];
        $visible = $data['sections_visible'] ?? [];
        $nav = [];
        foreach (self::NAV as $field => $menu) {
            if (array_key_exists($field, $data)) {
                $nav[$menu] = (bool) $data[$field];
            }
            unset($data[$field]);
        }
        $navLabel = array_key_exists('nav_label', $data) ? trim((string) $data['nav_label']) : null;
        unset($data['sections_content'], $data['sections_visible'], $data['nav_label'], $data['slug']);

        DB::transaction(function () use ($record, $data, $content, $visible): void {
            $record->update($data);

            foreach ($record->sections as $section) {
                if (! array_key_exists($section->key, $content)) {
                    continue;
                }
                $section->content = $content[$section->key];
                $section->is_published = (bool) ($visible[$section->key] ?? $section->is_published);
                // Saves (and refreshes the website) only when something changed.
                $section->save();
            }
        });

        if ($record->slug !== 'shared') {
            foreach ($nav as $menu => $show) {
                Navigation::toggle($menu, $record->fresh(), $show, $navLabel);
            }
        }

        return $record;
    }
}
