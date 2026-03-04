<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function getConnection(): ?string
    {
        return config('logpulse.connection');
    }

    public function up(): void
    {
        $connection = $this->getConnection();

        Schema::connection($connection)->create('logpulse_issues', function (Blueprint $table) {
            $table->id();
            $table->string('fingerprint', 64)->unique();
            $table->string('level', 20)->index();
            $table->string('status', 20)->default('ongoing')->index();
            $table->string('exception_class')->nullable();
            $table->text('message');
            $table->string('file')->nullable();
            $table->unsignedInteger('line')->nullable();
            $table->json('stack_trace')->nullable();
            $table->json('context')->nullable();
            $table->unsignedBigInteger('event_count')->default(0);
            $table->timestamp('first_seen_at')->nullable();
            $table->timestamp('last_seen_at')->nullable()->index();
            $table->timestamp('resolved_at')->nullable();
            $table->timestamps();
        });

        Schema::connection($connection)->create('logpulse_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('issue_id')->constrained('logpulse_issues')->cascadeOnDelete();
            $table->string('level', 20);
            $table->text('message');
            $table->string('exception_class')->nullable();
            $table->string('file')->nullable();
            $table->unsignedInteger('line')->nullable();
            $table->json('stack_trace')->nullable();
            $table->json('context')->nullable();
            $table->string('request_method', 10)->nullable();
            $table->text('request_url')->nullable();
            $table->json('request_headers')->nullable();
            $table->json('request_body')->nullable();
            $table->text('raw_entry')->nullable();
            $table->timestamp('occurred_at')->nullable()->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        $connection = $this->getConnection();

        Schema::connection($connection)->dropIfExists('logpulse_events');
        Schema::connection($connection)->dropIfExists('logpulse_issues');
    }
};
