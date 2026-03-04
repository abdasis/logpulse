<?php

namespace Abdasis\LogPulse\DTOs;

use Abdasis\LogPulse\Enums\LogLevel;
use Carbon\Carbon;

readonly class ParsedLogEntry
{
    public function __construct(
        public LogLevel $level,
        public string $message,
        public ?string $exceptionClass,
        public ?string $file,
        public ?int $line,
        /** @var StackFrame[] */
        public array $stackTrace,
        public array $context,
        public ?string $requestMethod,
        public ?string $requestUrl,
        public Carbon $occurredAt,
        public string $rawEntry,
    ) {}
}
