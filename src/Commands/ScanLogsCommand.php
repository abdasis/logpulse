<?php

namespace Abdasis\LogPulse\Commands;

use Abdasis\LogPulse\Services\LogScanner;
use Illuminate\Console\Command;

class ScanLogsCommand extends Command
{
    protected $signature = 'logpulse:scan';

    protected $description = 'Scan Laravel log files and aggregate errors into LogPulse';

    public function handle(LogScanner $scanner): int
    {
        $this->info('Scanning log files...');

        $stats = $scanner->scan();
        cache()->put('logpulse:last_scan', time());

        $this->info("Files scanned: {$stats['files_scanned']}");
        $this->info("Entries found: {$stats['entries_found']}");
        $this->info("Issues affected: {$stats['issues_created']}");

        return self::SUCCESS;
    }
}
