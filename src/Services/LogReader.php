<?php

namespace Abdasis\LogPulse\Services;

class LogReader
{
    public function __construct(
        private LogParser $parser,
    ) {}

    /**
     * @return array{entries: array<int, array<string, mixed>>, total: int, per_page: int, current_page: int, last_page: int}
     */
    public function read(string $filePath, int $page = 1, int $perPage = 50, ?string $level = null, ?string $search = null): array
    {
        if (! file_exists($filePath)) {
            return $this->emptyResult($perPage, $page);
        }

        $raw = file_get_contents($filePath);
        if ($raw === false) {
            return $this->emptyResult($perPage, $page);
        }

        $entries = array_reverse($this->parser->parse($raw));

        if ($level !== null) {
            $entries = array_values(array_filter($entries, fn ($e) => $e->level->value === $level));
        }

        if ($search !== null && $search !== '') {
            $needle = strtolower($search);
            $entries = array_values(array_filter($entries, function ($e) use ($needle) {
                return str_contains(strtolower($e->message), $needle)
                    || str_contains(strtolower($e->exceptionClass ?? ''), $needle);
            }));
        }

        $total = count($entries);
        $lastPage = max(1, (int) ceil($total / $perPage));
        $page = max(1, min($page, $lastPage));
        $offset = ($page - 1) * $perPage;

        $sliced = array_slice($entries, $offset, $perPage);

        return [
            'entries' => array_map(fn ($e) => [
                'level' => $e->level->value,
                'message' => $e->message,
                'exception_class' => $e->exceptionClass,
                'file' => $e->file,
                'line' => $e->line,
                'stack_trace' => array_map(fn ($f) => [
                    'number' => $f->number,
                    'file' => $f->file,
                    'line' => $f->line,
                    'class' => $f->class,
                    'method' => $f->method,
                    'is_vendor' => $f->isVendor,
                ], $e->stackTrace),
                'context' => $e->context,
                'occurred_at' => $e->occurredAt->toIso8601String(),
                'raw_entry' => $e->rawEntry,
            ], $sliced),
            'total' => $total,
            'per_page' => $perPage,
            'current_page' => $page,
            'last_page' => $lastPage,
        ];
    }

    /** @return array{entries: array<never>, total: int, per_page: int, current_page: int, last_page: int} */
    private function emptyResult(int $perPage, int $page): array
    {
        return ['entries' => [], 'total' => 0, 'per_page' => $perPage, 'current_page' => $page, 'last_page' => 1];
    }
}
