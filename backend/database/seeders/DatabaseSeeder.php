<?php

namespace Database\Seeders;

use App\Filament\Support\ContentForm;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Page;
use App\Models\PageSection;
use App\Models\Product;
use App\Models\Setting;
use App\Models\Testimonial;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Seeds the CMS with the website's current content, exported from the
 * Next.js app by scripts/export-frontend-content.mjs into data/content.json.
 *
 * Safe to re-run: it never changes or restores anything edited in the
 * admin. Pages and their sections only gain entries that are missing (so a
 * section added to the website later shows up in the CMS); every other
 * collection is seeded only while its table is still empty, so deleted items
 * don't come back; settings only fill keys that have no value yet.
 */
class DatabaseSeeder extends Seeder
{
    /** @var array<string, mixed> */
    private array $data;

    public function run(): void
    {
        $this->data = json_decode(file_get_contents(__DIR__.'/data/content.json'), true, flags: JSON_THROW_ON_ERROR);

        $this->seedAdmin();
        $this->seedSettings();
        $this->seedPages();
        $this->seedCollection(Brand::class, $this->data['brands']);
        $this->seedCollection(Category::class, $this->data['categories']);
        $this->seedCollection(Product::class, $this->data['products']);
        $this->seedCollection(Testimonial::class, $this->data['testimonials']);
    }

    private function seedAdmin(): void
    {
        User::firstOrCreate(
            ['email' => env('ADMIN_EMAIL', 'admin@naturalwunderz.com')],
            ['name' => env('ADMIN_NAME', 'Natural Wunderz Admin'), 'password' => env('ADMIN_PASSWORD', 'ChangeMe123!')],
        );
    }

    private function seedSettings(): void
    {
        $defaults = $this->data['settings'] + [
            'smtp_port' => 587,
            'smtp_encryption' => 'tls',
            'notify_on_contact' => true,
            // Site settings → Search engines: indexing stays off until switched on there.
            'search_indexing' => false,
            'robots_disallow' => \App\Support\Robots::DEFAULT_DISALLOW,
            'robots_block_ai' => false,
            'auto_reply_enabled' => false,
            'auto_reply_subject' => 'Thanks for contacting Natural Wunderz',
            'auto_reply_body' => "Hi {name},\n\nThank you for reaching out about {interest}. Our team will get back to you within one business day.\n\nNatural Wunderz",
        ];

        foreach ($defaults as $key => $value) {
            if (Setting::get($key) === null) {
                Setting::set($key, $value);
            }
        }
    }

    private function seedPages(): void
    {
        foreach ($this->data['pages'] as $order => $page) {
            $record = Page::firstOrCreate(['slug' => $page['slug']], [
                'title' => $page['title'],
                'seo_title' => $page['seo_title'] ?? null,
                'seo_description' => $page['seo_description'] ?? null,
                'sort_order' => $order,
                'is_published' => true,
            ]);

            foreach ($page['sections'] as $sectionOrder => $section) {
                PageSection::firstOrCreate(['page_id' => $record->id, 'key' => $section['key']], [
                    'label' => $section['label'],
                    'content' => $section['content'],
                    'schema' => ContentForm::infer($section['content']),
                    'sort_order' => $sectionOrder,
                    'is_published' => true,
                ]);
            }
        }
    }

    /** @param  class-string<\Illuminate\Database\Eloquent\Model>  $model */
    private function seedCollection(string $model, array $rows): void
    {
        if ($model::query()->exists()) {
            return;
        }
        foreach ($rows as $order => $row) {
            $model::create($row + ['sort_order' => $order, 'is_published' => true]);
        }
    }
}
