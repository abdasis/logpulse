<?php

namespace Abdasis\LogPulse\Models;

use Abdasis\LogPulse\Enums\LogLevel;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Event extends Model
{
    protected $table = 'logpulse_events';

    protected $guarded = [];

    public function getConnectionName(): ?string
    {
        return config('logpulse.connection');
    }

    protected function casts(): array
    {
        return [
            'level' => LogLevel::class,
            'stack_trace' => 'array',
            'context' => 'array',
            'request_headers' => 'array',
            'request_body' => 'array',
            'occurred_at' => 'datetime',
        ];
    }

    public function issue(): BelongsTo
    {
        return $this->belongsTo(Issue::class);
    }
}
