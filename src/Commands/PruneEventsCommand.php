<?php

namespace Abdasis\LogPulse\Commands;

use Abdasis\LogPulse\Models\Event;
use Illuminate\Console\Command;

class PruneEventsCommand extends Command
{
    protected $signature = 'logpulse:prune {--days=}';

    protected $description = 'Delete old LogPulse events beyond retention period';

    public function handle(): int
    {
        $days = $this->option('days') ?? config('logpulse.retention_days', 30);

        $this->info("Pruning events older than {$days} days...");

        $count = Event::where('occurred_at', '<', now()->subDays((int) $days))->delete();

        $this->info("Deleted {$count} events.");

        return self::SUCCESS;
    }
}
