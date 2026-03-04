<?php

namespace Abdasis\LogPulse\Services;

use Abdasis\LogPulse\DTOs\ParsedLogEntry;
use Abdasis\LogPulse\DTOs\StackFrame;
use Abdasis\LogPulse\Enums\LogLevel;
use Carbon\Carbon;

class LogParser
{
    private const LOG_PATTERN = '/^\[(\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}\.?\d*[+-]?\d*:?\d*)\]\s+\w+\.(\w+):\s+(.*)/s';

    private const STACK_FRAME_PATTERN = '/^#(\d+)\s+(.+?)(?:\((\d+)\))?:\s*(.*)/';

    private const EXCEPTION_PATTERN = '/^([\w\\\\]+(?:Exception|Error|Throwable))\s*(?::\s*(.+?))?(?:\s+in\s+(.+?):(\d+))?$/s';

    /**
     * @return ParsedLogEntry[]
     */
    public function parse(string $rawContent): array
    {
        $entries = [];
        $chunks = $this->splitIntoEntries($rawContent);

        foreach ($chunks as $chunk) {
            $entry = $this->parseEntry($chunk);
            if ($entry !== null) {
                $entries[] = $entry;
            }
        }

        return $entries;
    }

    /**
     * @return string[]
     */
    private function splitIntoEntries(string $content): array
    {
        $lines = explode("\n", $content);
        $entries = [];
        $current = '';

        foreach ($lines as $line) {
            if (preg_match('/^\[\d{4}-\d{2}-\d{2}/', $line) && $current !== '') {
                $entries[] = $current;
                $current = $line;
            } else {
                $current .= ($current !== '' ? "\n" : '').$line;
            }
        }

        if ($current !== '') {
            $entries[] = $current;
        }

        return $entries;
    }

    private function parseEntry(string $raw): ?ParsedLogEntry
    {
        if (! preg_match(self::LOG_PATTERN, $raw, $matches)) {
            return null;
        }

        $timestamp = $matches[1];
        $levelStr = strtolower($matches[2]);
        $body = $matches[3];

        $level = LogLevel::tryFrom($levelStr);
        if ($level === null) {
            return null;
        }

        $occurredAt = Carbon::parse($timestamp);
        $exceptionClass = null;
        $file = null;
        $line = null;
        $message = $body;
        $stackTrace = [];
        $context = [];
        $requestMethod = null;
        $requestUrl = null;

        // Parse exception info from the message body
        $bodyLines = explode("\n", $body);
        $firstLine = trim($bodyLines[0]);

        if (preg_match(self::EXCEPTION_PATTERN, $firstLine, $exMatch)) {
            $exceptionClass = $exMatch[1];
            $message = ! empty($exMatch[2]) ? $exMatch[2] : $exceptionClass;
            $file = ! empty($exMatch[3]) ? $exMatch[3] : null;
            $line = ! empty($exMatch[4]) ? (int) $exMatch[4] : null;
        }

        // Parse stack trace frames
        foreach ($bodyLines as $bodyLine) {
            $bodyLine = trim($bodyLine);
            if (preg_match(self::STACK_FRAME_PATTERN, $bodyLine, $frameMatch)) {
                $frameFile = $frameMatch[2];
                $frameLine = ! empty($frameMatch[3]) ? (int) $frameMatch[3] : 0;
                $call = $frameMatch[4] ?? '';

                $frameClass = null;
                $frameMethod = null;
                if (str_contains($call, '->') || str_contains($call, '::')) {
                    $parts = preg_split('/->|::/', $call, 2);
                    $frameClass = $parts[0] ?? null;
                    $frameMethod = isset($parts[1]) ? rtrim($parts[1], '()') : null;
                }

                $isVendor = str_contains($frameFile, '/vendor/');

                $stackTrace[] = new StackFrame(
                    number: (int) $frameMatch[1],
                    file: $frameFile,
                    line: $frameLine,
                    class: $frameClass,
                    method: $frameMethod,
                    isVendor: $isVendor,
                );
            }
        }

        // Try to extract request context from {"exception":"[object]..."} pattern
        if (preg_match('/\{".*?\}$/s', $body, $jsonMatch)) {
            $decoded = json_decode($jsonMatch[0], true);
            if (is_array($decoded)) {
                $context = $decoded;
            }
        }

        return new ParsedLogEntry(
            level: $level,
            message: $message,
            exceptionClass: $exceptionClass,
            file: $file,
            line: $line,
            stackTrace: $stackTrace,
            context: $context,
            requestMethod: $requestMethod,
            requestUrl: $requestUrl,
            occurredAt: $occurredAt,
            rawEntry: $raw,
        );
    }
}
