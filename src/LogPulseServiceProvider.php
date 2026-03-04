<?php

namespace Abdasis\LogPulse;

use Abdasis\LogPulse\Commands\PruneEventsCommand;
use Abdasis\LogPulse\Commands\ScanLogsCommand;
use Illuminate\Support\ServiceProvider;

class LogPulseServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->mergeConfigFrom(__DIR__.'/../config/logpulse.php', 'logpulse');

        $this->app->singleton(Services\LogParser::class);
        $this->app->singleton(Services\LogReader::class);
        $this->app->singleton(Services\Fingerprinter::class);
        $this->app->singleton(Services\LogAggregator::class, function ($app) {
            return new Services\LogAggregator($app->make(Services\Fingerprinter::class));
        });
        $this->app->singleton(Services\LogScanner::class, function ($app) {
            return new Services\LogScanner(
                $app->make(Services\LogParser::class),
                $app->make(Services\LogAggregator::class),
            );
        });
    }

    public function boot(): void
    {
        $this->loadRoutesFrom(__DIR__.'/../routes/web.php');
        $this->loadMigrationsFrom(__DIR__.'/../database/migrations');

        if ($this->app->runningInConsole()) {
            $this->commands([
                ScanLogsCommand::class,
                PruneEventsCommand::class,
            ]);

            $this->publishes([
                __DIR__.'/../config/logpulse.php' => config_path('logpulse.php'),
            ], 'logpulse-config');

            $this->publishes([
                __DIR__.'/../database/migrations/' => database_path('migrations'),
            ], 'logpulse-migrations');

            $this->publishes([
                __DIR__.'/../stubs/pages/' => resource_path('js/pages/admin/logpulse/'),
            ], 'logpulse-pages');
        }
    }
}
