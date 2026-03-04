<?php

namespace Abdasis\LogPulse\Services;

use Abdasis\LogPulse\DTOs\ParsedLogEntry;
use Abdasis\LogPulse\Enums\IssueStatus;
use Abdasis\LogPulse\Models\Event;
use Abdasis\LogPulse\Models\Issue;

class LogAggregator
{
    public function __construct(
        private Fingerprinter $fingerprinter,
    ) {}

    public function aggregate(ParsedLogEntry $entry): Issue
    {
        $fingerprint = $this->fingerprinter->generate($entry);

        $issue = Issue::query()->firstOrCreate(
            ['fingerprint' => $fingerprint],
            [
                'level' => $entry->level,
                'status' => IssueStatus::Ongoing,
                'exception_class' => $entry->exceptionClass,
                'message' => $entry->message,
                'file' => $entry->file,
                'line' => $entry->line,
                'stack_trace' => array_map(fn ($f) => $f->toArray(), $entry->stackTrace),
                'context' => $entry->context,
                'event_count' => 0,
                'first_seen_at' => $entry->occurredAt,
                'last_seen_at' => $entry->occurredAt,
            ],
        );

        // If issue was resolved but error reappeared, mark as regressed
        if ($issue->status === IssueStatus::Resolved) {
            $issue->update([
                'status' => IssueStatus::Ongoing,
                'resolved_at' => null,
            ]);
        }

        // Update latest occurrence info
        $issue->increment('event_count');
        $issue->update([
            'last_seen_at' => $entry->occurredAt,
            'stack_trace' => array_map(fn ($f) => $f->toArray(), $entry->stackTrace),
            'context' => $entry->context,
        ]);

        // Store individual event
        Event::query()->create([
            'issue_id' => $issue->id,
            'level' => $entry->level,
            'message' => $entry->message,
            'exception_class' => $entry->exceptionClass,
            'file' => $entry->file,
            'line' => $entry->line,
            'stack_trace' => array_map(fn ($f) => $f->toArray(), $entry->stackTrace),
            'context' => $entry->context,
            'request_method' => $entry->requestMethod,
            'request_url' => $entry->requestUrl,
            'raw_entry' => $entry->rawEntry,
            'occurred_at' => $entry->occurredAt,
        ]);

        return $issue->fresh();
    }
}
