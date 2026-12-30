<?php

namespace App\Services\Media;

use Illuminate\Support\Facades\Storage;

class AutoWebpService
{
    public const MAX_WIDTH = 1400;
    public const QUALITY = 78;

    /**
     * Convert a file on the public storage disk into a sibling .webp file
     * (preserving the original path & filename for 100% backwards compatibility).
     *
     * @return array{status:string,saved_bytes?:int,webp_path?:string,reason?:string}
     */
    public static function convertStoragePath(string $relativePath, bool $force = false): array
    {
        $fullPath = Storage::disk('public')->path(ltrim($relativePath, '/'));
        return self::convertAbsolutePath($fullPath, $force);
    }

    /**
     * Convert an absolute JPG/JPEG/PNG file path into "<path>.webp" sibling.
     *
     * @return array{status:string,saved_bytes?:int,webp_path?:string,reason?:string}
     */
    public static function convertAbsolutePath(string $sourcePath, bool $force = false): array
    {
        if (!function_exists('imagewebp')) {
            return ['status' => 'skipped', 'reason' => 'gd_webp_missing'];
        }

        if (!is_file($sourcePath) || !is_readable($sourcePath)) {
            return ['status' => 'skipped', 'reason' => 'not_readable'];
        }

        $ext = strtolower(pathinfo($sourcePath, PATHINFO_EXTENSION));
        if (!in_array($ext, ['jpg', 'jpeg', 'png'], true)) {
            return ['status' => 'skipped', 'reason' => 'unsupported_ext'];
        }

        $webpPath = $sourcePath . '.webp';
        if (!$force && is_file($webpPath) && filemtime($webpPath) >= filemtime($sourcePath)) {
            return ['status' => 'exists', 'webp_path' => $webpPath];
        }

        $origSize = @filesize($sourcePath);
        if (!$origSize || $origSize < 1024) {
            return ['status' => 'skipped', 'reason' => 'too_small'];
        }

        // Skip huge corrupted files (>25MB) to protect memory
        if ($origSize > 25 * 1024 * 1024) {
            return ['status' => 'skipped', 'reason' => 'too_large'];
        }

        $info = @getimagesize($sourcePath);
        if (!$info || empty($info[0]) || empty($info[1])) {
            return ['status' => 'skipped', 'reason' => 'invalid_image'];
        }

        [$width, $height] = $info;
        $src = match ($info['mime'] ?? '') {
            'image/jpeg' => @imagecreatefromjpeg($sourcePath),
            'image/png' => @imagecreatefrompng($sourcePath),
            default => false,
        };

        if (!$src) {
            return ['status' => 'skipped', 'reason' => 'decode_failed'];
        }

        // Handle EXIF orientation for JPEGs so rotated phone photos stay upright
        if (($info['mime'] ?? '') === 'image/jpeg' && function_exists('exif_read_data')) {
            $exif = @exif_read_data($sourcePath);
            $orientation = (int) ($exif['Orientation'] ?? 1);
            if ($orientation === 3) {
                $rot = @imagerotate($src, 180, 0);
                if ($rot) { imagedestroy($src); $src = $rot; }
            } elseif ($orientation === 6) {
                $rot = @imagerotate($src, -90, 0);
                if ($rot) { imagedestroy($src); $src = $rot; [$width, $height] = [$height, $width]; }
            } elseif ($orientation === 8) {
                $rot = @imagerotate($src, 90, 0);
                if ($rot) { imagedestroy($src); $src = $rot; [$width, $height] = [$height, $width]; }
            }
        }

        $targetW = $width;
        $targetH = $height;
        if ($width > self::MAX_WIDTH) {
            $ratio = self::MAX_WIDTH / $width;
            $targetW = self::MAX_WIDTH;
            $targetH = max(1, (int) round($height * $ratio));
        }

        $dst = imagecreatetruecolor($targetW, $targetH);
        if (($info['mime'] ?? '') === 'image/png') {
            imagealphablending($dst, false);
            imagesavealpha($dst, true);
            $transparent = imagecolorallocatealpha($dst, 0, 0, 0, 127);
            imagefilledrectangle($dst, 0, 0, $targetW, $targetH, $transparent);
        }

        imagecopyresampled($dst, $src, 0, 0, 0, 0, $targetW, $targetH, $width, $height);
        imagedestroy($src);

        $tmpPath = $webpPath . '.tmp.' . getmypid();
        $ok = @imagewebp($dst, $tmpPath, self::QUALITY);
        imagedestroy($dst);

        if (!$ok || !is_file($tmpPath)) {
            @unlink($tmpPath);
            return ['status' => 'failed', 'reason' => 'encode_failed'];
        }

        $webpSize = @filesize($tmpPath) ?: 0;
        // Keep WebP only if it is actually smaller than the original
        if ($webpSize === 0 || $webpSize >= $origSize) {
            @unlink($tmpPath);
            return ['status' => 'skipped', 'reason' => 'not_smaller'];
        }

        @rename($tmpPath, $webpPath);
        @chmod($webpPath, 0644);
        // Ensure web server user owns it if running as root
        if (function_exists('posix_geteuid') && posix_geteuid() === 0) {
            @chown($webpPath, 'www');
            @chgrp($webpPath, 'www');
        }

        return [
            'status' => 'converted',
            'webp_path' => $webpPath,
            'saved_bytes' => $origSize - $webpSize,
        ];
    }
}
