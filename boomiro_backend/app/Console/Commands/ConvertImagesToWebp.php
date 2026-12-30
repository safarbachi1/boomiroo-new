<?php

namespace App\Console\Commands;

use App\Services\Media\AutoWebpService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;
use RecursiveDirectoryIterator;
use RecursiveIteratorIterator;

class ConvertImagesToWebp extends Command
{
    protected $signature = 'images:convert-webp
                            {--dir= : Optional subdirectory inside storage/app/public}
                            {--limit=0 : Maximum number of images to convert in this run (0 = unlimited)}
                            {--force : Re-generate existing .webp siblings}';

    protected $description = 'Convert JPG/JPEG/PNG images in public storage to lightweight sibling .webp files (preserving original paths)';

    public function handle(): int
    {
        if (!function_exists('imagewebp')) {
            $this->error('PHP GD WebP support is not available.');
            return self::FAILURE;
        }

        $base = Storage::disk('public')->path(trim((string) $this->option('dir'), '/'));
        if (!is_dir($base)) {
            $this->error("Directory not found: {$base}");
            return self::FAILURE;
        }

        $limit = (int) $this->option('limit');
        $force = (bool) $this->option('force');

        $converted = 0;
        $exists = 0;
        $skipped = 0;
        $failed = 0;
        $savedBytes = 0;

        $it = new RecursiveIteratorIterator(
            new RecursiveDirectoryIterator($base, RecursiveDirectoryIterator::SKIP_DOTS)
        );

        foreach ($it as $file) {
            if (!$file->isFile()) {
                continue;
            }
            $ext = strtolower($file->getExtension());
            if (!in_array($ext, ['jpg', 'jpeg', 'png'], true)) {
                continue;
            }

            $res = AutoWebpService::convertAbsolutePath($file->getPathname(), $force);
            switch ($res['status']) {
                case 'converted':
                    $converted++;
                    $savedBytes += (int) ($res['saved_bytes'] ?? 0);
                    break;
                case 'exists':
                    $exists++;
                    break;
                case 'failed':
                    $failed++;
                    break;
                default:
                    $skipped++;
                    break;
            }

            if ($limit > 0 && $converted >= $limit) {
                break;
            }
        }

        $savedMb = round($savedBytes / (1024 * 1024), 2);
        $this->info("WebP done: converted={$converted}, exists={$exists}, skipped={$skipped}, failed={$failed}, saved={$savedMb} MB");

        return self::SUCCESS;
    }
}
