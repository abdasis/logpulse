<?php

namespace Abdasis\LogPulse\Models;

use Abdasis\LogPulse\Enums\IssueStatus;
use Abdasis\LogPulse\Enums\LogLevel;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Issue extends Model
{
    protected $table = 'logpulse_issues';

    protected $guarded = [];

    public function getConnectionName(): ?string
    {
        return config('logpulse.connection');
    }

    protected function casts(): array
    {
        return [
            'level' => LogLevel::class,
            'status' => IssueStatus::class,
            'first_seen_at' => 'datetime',
            'last_seen_at' => 'datetime',
            'resolved_at' => 'datetime',
            'stack_trace' => 'array',
            'context' => 'array',
        ];
    }

    public function events(): HasMany
    {
        return $this->hasMany(Event::class);
    }

    public function scopeOngoing($query)
    {
        return $query->where('status', IssueStatus::Ongoing);
    }

    public function scopeResolved($query)
    {
        return $query->where('status', IssueStatus::Resolved);
    }

    public function scopeArchived($query)
    {
        return $query->where('status', IssueStatus::Archived);
    }

    public function scopeOfLevel($query, LogLevel $level)
    {
        return $query->where('level', $level);
    }

    public function resolve(): void
    {
        $this->update([
            'status' => IssueStatus::Resolved,
            'resolved_at' => now(),
        ]);
    }

    public function reopen(): void
    {
        $this->update([
            'status' => IssueStatus::Ongoing,
            'resolved_at' => null,
        ]);
    }

    public function archive(): void
    {
        $this->update([
            'status' => IssueStatus::Archived,
        ]);
    }
}
