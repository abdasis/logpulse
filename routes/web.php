<?php

use Abdasis\LogPulse\Http\Controllers\DashboardController;
use Abdasis\LogPulse\Http\Controllers\IssueController;
use Illuminate\Support\Facades\Route;

Route::group([
    'prefix' => config('logpulse.prefix', 'cat-admin/logpulse'),
    'middleware' => config('logpulse.middleware', ['web', 'auth.admin']),
    'as' => 'logpulse.',
], function () {
    Route::get('/', [DashboardController::class, 'index'])->name('index');

    Route::get('/issues/{issue}', [IssueController::class, 'show'])->name('issues.show');
    Route::post('/issues/{issue}/resolve', [IssueController::class, 'resolve'])->name('issues.resolve');
    Route::post('/issues/{issue}/reopen', [IssueController::class, 'reopen'])->name('issues.reopen');
    Route::post('/issues/{issue}/archive', [IssueController::class, 'archive'])->name('issues.archive');
    Route::delete('/issues/{issue}', [IssueController::class, 'destroy'])->name('issues.destroy');
});
