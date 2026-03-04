<?php

namespace Abdasis\LogPulse\Enums;

enum IssueStatus: string
{
    case Ongoing = 'ongoing';
    case Resolved = 'resolved';
    case Archived = 'archived';

    public function color(): string
    {
        return match ($this) {
            self::Ongoing => 'destructive',
            self::Resolved => 'success',
            self::Archived => 'secondary',
        };
    }

    public function label(): string
    {
        return ucfirst($this->value);
    }
}
