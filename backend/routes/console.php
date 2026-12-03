<?php

use App\Support\Instagram;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

// Keeps the Instagram token (Site settings → Instagram) from expiring.
// Needs the scheduler: a cron entry running `php artisan schedule:run` every minute.
Artisan::command('instagram:refresh-token', function () {
    $this->info(Instagram::refreshToken() ? 'Instagram token refreshed.' : 'No token refreshed (none saved, or Instagram refused).');
})->purpose('Refresh the long-lived Instagram access token');

Schedule::command('instagram:refresh-token')->weekly();
