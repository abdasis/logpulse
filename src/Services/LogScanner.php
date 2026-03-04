<?php

namespace Abdasis\LogPulse\Services;

use Illuminate\Support\Facades\File;

class LogScanner
{
    private array $positions = [];

    public function __construct(
        private LogParser $parser,
        private LogAggregator $aggregator,
    ) {}

    public function scan(?string $onlyFile = null): array
    {
        $this->loadPositions();

        $stats = ['files_scanned' => 0, 'entries_found' => 0, 'issues_created' => 0];

        if ($onlyFile !== null) {
            if (file_exists($onlyFile)) {
                $result = $this->scanFile($onlyFile);
                $stats['files_scanned']++;
                $stats['entries_found'] += $result['entries'];
                $stats['issues_created'] += $result['issues'];
            }

            $this->savePositions();

            return $stats;
        }

        $logPaths = config('logpulse.log_paths', [storage_path('logs')]);
        $pattern = config('logpulse.log_pattern', 'laravel*.log');

        foreach ($logPaths as $logPath) {
            $files = File::glob(rtrim($logPath, '/').'/'.$pattern);

            foreach ($files as $file) {
                $result = $this->scanFile($file);
                $stats['files_scanned']++;
                $stats['entries_found'] += $result['entries'];
                $stats['issues_created'] += $result['issues'];
            }
        }

        $this->savePositions();

        return $stats;
    }

    private function scanFile(string $filePath): array
    {
        $fileKey = md5($filePath);
        $fileSize = filesize($filePath);
        $lastPosition = $this->positions[$fileKey]['offset'] ?? 0;
        $lastInode = $this->positions[$fileKey]['inode'] ?? null;
        $currentInode = fileinode($filePath);

        // File was rotated — start from beginning
        if ($lastInode !== null && $lastInode !== $currentInode) {
            $lastPosition = 0;
        }

        // No new content
        if ($fileSize <= $lastPosition) {
            return ['entries' => 0, 'issues' => 0];
        }

        $handle = fopen($filePath, 'r');
        if ($handle === false) {
            return ['entries' => 0, 'issues' => 0];
        }

        fseek($handle, $lastPosition);
        $newContent = fread($handle, $fileSize - $lastPosition);
        fclose($handle);

        $entries = $this->parser->parse($newContent);
        $issueIds = [];

        foreach ($entries as $entry) {
            $issue = $this->aggregator->aggregate($entry);
            $issueIds[$issue->id] = true;
        }

        $this->positions[$fileKey] = [
            'offset' => $fileSize,
            'inode' => $currentInode,
            'path' => $filePath,
        ];

        return [
            'entries' => count($entries),
            'issues' => count($issueIds),
        ];
    }

    private function loadPositions(): void
    {
        $positionFile = config('logpulse.position_file');

        if (file_exists($positionFile)) {
            $content = file_get_contents($positionFile);
            $this->positions = json_decode($content, true) ?? [];
        }
    }

    private function savePositions(): void
    {
        $positionFile = config('logpulse.position_file');
        $dir = dirname($positionFile);

        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        file_put_contents($positionFile, json_encode($this->positions, JSON_PRETTY_PRINT));
    }
}
