<?php

namespace Abdasis\LogPulse\DTOs;

readonly class StackFrame
{
    public function __construct(
        public int $number,
        public string $file,
        public int $line,
        public ?string $class,
        public ?string $method,
        public bool $isVendor,
    ) {}

    public function toArray(): array
    {
        return [
            'number' => $this->number,
            'file' => $this->file,
            'line' => $this->line,
            'class' => $this->class,
            'method' => $this->method,
            'is_vendor' => $this->isVendor,
        ];
    }
}
