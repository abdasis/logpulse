<?php

namespace Abdasis\LogPulse\Services;

use Abdasis\LogPulse\DTOs\ParsedLogEntry;

class Fingerprinter
{
    public function generate(ParsedLogEntry $entry): string
    {
        $firstLine = strtok($entry->message, "\n");
        $normalized = preg_replace('/\b\d+\b/', '*', $firstLine);

        $parts = [
            $entry->exceptionClass ?? '',
            $entry->file ?? '',
            $entry->line ?? 0,
            $normalized,
        ];

        return md5(implode('|', $parts));
    }
}
