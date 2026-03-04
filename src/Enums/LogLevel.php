<?php

namespace Abdasis\LogPulse\Enums;

enum LogLevel: string
{
    case Emergency = 'emergency';
    case Alert = 'alert';
    case Critical = 'critical';
    case Error = 'error';
    case Warning = 'warning';
    case Notice = 'notice';
    case Info = 'info';
    case Debug = 'debug';

    public function color(): string
    {
        return match ($this) {
            self::Emergency, self::Alert, self::Critical => 'destructive',
            self::Error => 'destructive',
            self::Warning => 'warning',
            self::Notice, self::Info => 'secondary',
            self::Debug => 'outline',
        };
    }

    public function label(): string
    {
        return ucfirst($this->value);
    }

    public function severity(): int
    {
        return match ($this) {
            self::Emergency => 0,
            self::Alert => 1,
            self::Critical => 2,
            self::Error => 3,
            self::Warning => 4,
            self::Notice => 5,
            self::Info => 6,
            self::Debug => 7,
        };
    }
}
