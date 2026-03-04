<?php

namespace Abdasis\LogPulse\Http\Controllers;

use Abdasis\LogPulse\Services\LogReader;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\File;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index(Request $request, LogReader $reader): \Inertia\Response
    {
        $logFiles = $this->resolveLogFiles();

        // Use selected file or fall back to first available
        $selectedFile = $request->input('file');
        if ($selectedFile === null || ! file_exists($selectedFile)) {
            $selectedFile = $logFiles[0]['path'] ?? null;
        }

        $result = $selectedFile
            ? $reader->read(
                filePath: $selectedFile,
                page: (int) $request->input('page', 1),
                perPage: 50,
                level: $request->input('level') ?: null,
                search: $request->input('search') ?: null,
            )
            : ['entries' => [], 'total' => 0, 'per_page' => 50, 'current_page' => 1, 'last_page' => 1];

        return Inertia::render('admin/logpulse/index', [
            'entries' => $result['entries'],
            'pagination' => [
                'total' => $result['total'],
                'per_page' => $result['per_page'],
                'current_page' => $result['current_page'],
                'last_page' => $result['last_page'],
            ],
            'logFiles' => $logFiles,
            'selectedFile' => $selectedFile,
            'filters' => $request->only(['search', 'level', 'file']),
        ]);
    }

    /** @return array<int, array{name: string, path: string, size: string, modified: string}> */
    private function resolveLogFiles(): array
    {
        $logPaths = config('logpulse.log_paths', [storage_path('logs')]);
        $files = [];

        foreach ($logPaths as $logPath) {
            foreach (File::glob(rtrim($logPath, '/').'/*.log') as $file) {
                $files[] = [
                    'name' => basename($file),
                    'path' => $file,
                    'size' => $this->formatBytes(filesize($file)),
                    'modified' => date('Y-m-d H:i', filemtime($file)),
                ];
            }
        }

        usort($files, fn ($a, $b) => $b['modified'] <=> $a['modified']);

        return $files;
    }

    private function formatBytes(int|false $bytes): string
    {
        if ($bytes === false || $bytes === 0) {
            return '0 B';
        }

        if ($bytes < 1024) {
            return $bytes.' B';
        }

        if ($bytes < 1048576) {
            return round($bytes / 1024, 1).' KB';
        }

        return round($bytes / 1048576, 1).' MB';
    }
}
