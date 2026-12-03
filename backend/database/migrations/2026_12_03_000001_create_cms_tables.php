<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Everything the Natural Wunderz website reads from the CMS.
 *
 * Structured copy (a brand card's photo layers, a testimonial's crop, a
 * page section's content) is stored as JSON in exactly the shape the
 * Next.js components use, so the API can hand it over unchanged.
 */
return new class extends Migration
{
    public function up(): void
    {
        // Site-wide key/value settings (SEO defaults, company, social, analytics, SMTP…).
        Schema::create('settings', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->longText('value')->nullable();
            $table->timestamps();
        });

        // The site's pages: SEO fields plus one row per section in page_sections.
        Schema::create('pages', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('title');
            $table->string('seo_title')->nullable();
            $table->text('seo_description')->nullable();
            $table->string('seo_keywords')->nullable();
            $table->string('og_image')->nullable();
            $table->string('robots')->default('index, follow');
            $table->boolean('is_published')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('page_sections', function (Blueprint $table) {
            $table->id();
            $table->foreignId('page_id')->constrained()->cascadeOnDelete();
            $table->string('key');
            $table->string('label');
            $table->json('content')->nullable();
            // The field layout the admin form is built from (inferred from the seeded content).
            $table->json('schema')->nullable();
            $table->boolean('is_published')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
            $table->unique(['page_id', 'key']);
        });

        // Our Brands: the home page card, the /brands row and the /brands/{slug} page.
        Schema::create('brands', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name');
            $table->json('title_lines')->nullable();
            $table->text('description')->nullable();
            $table->unsignedInteger('description_width')->default(400);
            $table->json('layers')->nullable();
            $table->string('shadow')->nullable();
            $table->string('photo_position')->nullable();
            // Detail page.
            $table->string('tagline')->nullable();
            $table->text('intro')->nullable();
            $table->json('story')->nullable();
            $table->json('categories')->nullable();
            $table->json('highlights')->nullable();
            $table->json('gallery')->nullable();
            $table->string('hero_image')->nullable();
            $table->boolean('has_page')->default(true);
            // SEO.
            $table->string('seo_title')->nullable();
            $table->text('seo_description')->nullable();
            $table->string('og_image')->nullable();
            $table->boolean('is_published')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        // Product categories: the home slider card, /products row, /categories/{slug} page and its spotlight.
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('title');
            $table->text('description')->nullable();
            $table->unsignedInteger('description_width')->default(266);
            $table->string('image')->nullable();
            $table->json('crop')->nullable();
            $table->json('product_types')->nullable();
            $table->json('spotlight')->nullable();
            $table->string('seo_title')->nullable();
            $table->text('seo_description')->nullable();
            $table->string('og_image')->nullable();
            $table->boolean('is_published')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique(); // the website's product id, e.g. "nw-eb-guava"
            $table->string('name');
            $table->text('summary')->nullable();
            $table->string('brand')->nullable();
            $table->string('brand_slug')->nullable()->index();
            $table->string('category_slug')->nullable()->index();
            $table->string('sub_category')->nullable();
            $table->string('scent')->nullable();
            $table->string('size')->nullable();
            $table->json('highlights')->nullable();
            $table->string('image')->nullable();
            $table->boolean('featured')->default(false);
            $table->boolean('is_published')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        // Customer reviews in the "What people are saying" slider.
        Schema::create('testimonials', function (Blueprint $table) {
            $table->id();
            $table->string('quote');
            $table->text('body')->nullable();
            $table->string('rating')->default('5.0');
            $table->string('author')->nullable();
            $table->string('badge')->nullable();
            $table->string('source')->nullable();
            $table->string('date')->nullable();
            $table->string('product')->nullable();
            $table->string('image')->nullable();
            $table->string('image_alt')->nullable();
            $table->json('frame')->nullable();
            $table->json('crop')->nullable();
            $table->decimal('tilt', 6, 2)->default(0);
            $table->decimal('product_tilt', 6, 2)->nullable();
            $table->json('quote_at')->nullable();
            $table->boolean('is_published')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        // Inquiries from the contact form.
        Schema::create('contact_submissions', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email');
            $table->string('phone', 40)->nullable();
            $table->string('company')->nullable();
            $table->string('interest')->nullable();
            $table->text('message')->nullable();
            $table->string('page')->nullable();
            $table->text('notes')->nullable();
            $table->string('status')->default('new');
            $table->string('ip_address', 45)->nullable();
            $table->string('user_agent')->nullable();
            $table->timestamps();
        });

        Schema::create('redirects', function (Blueprint $table) {
            $table->id();
            // Normalised path, e.g. "/old-page" or "/old-folder/*" (everything under it).
            $table->string('from_path', 500)->unique();
            // A path on the site ("/brands") or a full URL; empty for 410.
            $table->string('to_url', 1000)->nullable();
            $table->unsignedSmallInteger('status_code')->default(301);
            $table->boolean('is_active')->default(true);
            $table->string('notes', 500)->nullable();
            $table->timestamps();
        });

        Schema::create('custom_scripts', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            // "*" = every page, otherwise one page's path ("/", "/about", "/brands/suzu").
            $table->string('target', 500)->default('*');
            $table->string('location', 10)->default('head'); // head | body
            // Cookie category the snippet waits for: none (always), analytics or marketing.
            $table->string('consent', 20)->default('none');
            $table->longText('code');
            $table->boolean('is_active')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['custom_scripts', 'redirects', 'contact_submissions', 'testimonials', 'products', 'categories', 'brands', 'page_sections', 'pages', 'settings'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
