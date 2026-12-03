<?php

namespace App\Filament\Widgets;

use App\Filament\Resources\BrandResource;
use App\Filament\Resources\ContactSubmissionResource;
use App\Filament\Resources\ProductResource;
use App\Filament\Resources\RedirectResource;
use App\Models\Brand;
use App\Models\Category;
use App\Models\ContactSubmission;
use App\Models\Product;
use App\Models\Redirect;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

/** The dashboard's at-a-glance numbers: what needs attention, then what's live. */
class StudioOverview extends StatsOverviewWidget
{
    protected static ?int $sort = 1;

    protected function getStats(): array
    {
        $new = ContactSubmission::where('status', 'new')->count();

        return [
            Stat::make('New inquiries', $new)
                ->description(ContactSubmission::where('created_at', '>=', now()->subDays(30))->count().' in the last 30 days')
                ->color($new > 0 ? 'warning' : 'gray')
                ->icon('heroicon-o-inbox-arrow-down')
                ->url(ContactSubmissionResource::getUrl()),
            Stat::make('Brands', Brand::published()->count())
                ->description(Category::published()->count().' categories')
                ->icon('heroicon-o-sparkles')
                ->url(BrandResource::getUrl()),
            Stat::make('Products', Product::published()->count())
                ->description(Product::published()->where('featured', true)->count().' featured')
                ->icon('heroicon-o-shopping-bag')
                ->url(ProductResource::getUrl()),
            Stat::make('Redirects', Redirect::active()->count())
                ->description('active')
                ->icon('heroicon-o-arrow-uturn-right')
                ->url(RedirectResource::getUrl()),
        ];
    }
}
