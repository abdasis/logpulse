<?php

namespace Abdasis\LogPulse\Http\Controllers;

use Abdasis\LogPulse\Models\Event;
use Abdasis\LogPulse\Models\Issue;
use Carbon\Carbon;
use Illuminate\Routing\Controller;
use Inertia\Inertia;

class IssueController extends Controller
{
    public function show(Issue $issue): \Inertia\Response
    {
        $events = $issue->events()
            ->latest('occurred_at')
            ->paginate(50);

        // Event timeline chart for this issue — last 14 days
        $chartData = collect(range(13, 0))->map(function ($daysAgo) use ($issue) {
            $date = Carbon::today()->subDays($daysAgo);

            return [
                'date' => $date->format('M d'),
                'count' => Event::where('issue_id', $issue->id)
                    ->whereDate('occurred_at', $date)
                    ->count(),
            ];
        })->values()->all();

        // Latest event for detailed display
        $latestEvent = $issue->events()->latest('occurred_at')->first();

        return Inertia::render('admin/logpulse/show', [
            'issue' => $issue,
            'events' => $events,
            'chartData' => $chartData,
            'latestEvent' => $latestEvent,
            'logFiles' => $this->resolveLogFiles(),
        ]);
    }

    /** @return array<int, array{name: string, path: string, size: string, modified: string}> */
    private function resolveLogFiles(): array
    {
        $logPaths = config('logpulse.log_paths', [storage_path('logs')]);
        $pattern = config('logpulse.log_pattern', 'laravel*.log');
        $files = [];

        foreach ($logPaths as $logPath) {
            foreach (\Illuminate\Support\Facades\File::glob(rtrim($logPath, '/').'/'.$pattern) as $file) {
                $files[] = [
                    'name' => basename($file),
                    'path' => $file,
                    'size' => $this->formatBytes(filesize($file)),
                    'modified' => date('Y-m-d H:i', filemtime($file)),
                ];
            }

            foreach (\Illuminate\Support\Facades\File::glob(rtrim($logPath, '/').'/*.log') as $file) {
                $name = basename($file);
                if (! collect($files)->contains('name', $name)) {
                    $files[] = [
                        'name' => $name,
                        'path' => $file,
                        'size' => $this->formatBytes(filesize($file)),
                        'modified' => date('Y-m-d H:i', filemtime($file)),
                    ];
                }
            }
        }

        usort($files, fn ($a, $b) => $b['modified'] <=> $a['modified']);

        return $files;
    }

    private function formatBytes(int|false $bytes): string
    {
        if ($bytes === false) {
            return '0 B';
        }

        if ($bytes < 1024) {
            return $bytes.' B';
        }

        if ($bytes < 1048576) {
            return round($bytes / 1024, 1).' KB';
        }

        return round($bytes / 1048576, 1).' MB';
    }

    public function resolve(Issue $issue): \Illuminate\Http\RedirectResponse
    {
        $issue->resolve();

        return back()->with('success', 'Issue resolved.');
    }

    public function reopen(Issue $issue): \Illuminate\Http\RedirectResponse
    {
        $issue->reopen();

        return back()->with('success', 'Issue reopened.');
    }

    public function archive(Issue $issue): \Illuminate\Http\RedirectResponse
    {
        $issue->archive();

        return back()->with('success', 'Issue archived.');
    }

    public function destroy(Issue $issue): \Illuminate\Http\RedirectResponse
    {
        $issue->events()->delete();
        $issue->delete();

        return redirect()->route('logpulse.index')->with('success', 'Issue deleted.');
    }
}
