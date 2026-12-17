<?php

namespace App\Services;

use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\Process\Process;

class VideoCompressionService
{
    /**
     * Compress a stored video on the `public` disk using FFmpeg if available.
     *
     * @return array{path: string, compressed: bool, original_size: int, compressed_size: int}
     */
    public function compressPublicVideo(string $relativePath): array
    {
        $disk = Storage::disk('public');
        $fullInputPath = $disk->path($relativePath);
        $originalSize = is_file($fullInputPath) ? (int) filesize($fullInputPath) : 0;

        if (! is_file($fullInputPath) || $originalSize === 0) {
            return [
                'path' => $relativePath,
                'compressed' => false,
                'original_size' => $originalSize,
                'compressed_size' => $originalSize,
            ];
        }

        $ffmpeg = $this->findFfmpegBinary();
        if (! $ffmpeg) {
            Log::warning('VideoCompressionService: FFmpeg binary not found; keeping original video.');

            return [
                'path' => $relativePath,
                'compressed' => false,
                'original_size' => $originalSize,
                'compressed_size' => $originalSize,
            ];
        }

        $info = pathinfo($relativePath);
        $dir = ($info['dirname'] ?? '.') !== '.' ? $info['dirname'].'/' : '';
        $baseName = $info['filename'] ?? uniqid('video_', true);
        $tempRelativePath = $dir.$baseName.'_compressed.mp4';
        $finalRelativePath = $dir.$baseName.'.mp4';
        $fullOutputPath = $disk->path($tempRelativePath);
        $fullFinalPath = $disk->path($finalRelativePath);

        $process = new Process([
            $ffmpeg,
            '-y',
            '-i',
            $fullInputPath,
            '-vf',
            "scale='trunc(min(1280,iw)/2)*2':-2",
            '-c:v',
            'libx264',
            '-preset',
            'veryfast',
            '-crf',
            '28',
            '-pix_fmt',
            'yuv420p',
            '-c:a',
            'aac',
            '-b:a',
            '96k',
            '-ac',
            '2',
            '-movflags',
            '+faststart',
            $fullOutputPath,
        ]);
        $process->setTimeout(240);

        try {
            $process->run();
        } catch (\Throwable $e) {
            Log::warning('VideoCompressionService: FFmpeg execution failed.', [
                'error' => $e->getMessage(),
            ]);
            @unlink($fullOutputPath);

            return [
                'path' => $relativePath,
                'compressed' => false,
                'original_size' => $originalSize,
                'compressed_size' => $originalSize,
            ];
        }

        if (! $process->isSuccessful() || ! is_file($fullOutputPath)) {
            Log::warning('VideoCompressionService: FFmpeg exited with error.', [
                'exit_code' => $process->getExitCode(),
                'stderr' => substr($process->getErrorOutput(), -500),
            ]);
            @unlink($fullOutputPath);

            return [
                'path' => $relativePath,
                'compressed' => false,
                'original_size' => $originalSize,
                'compressed_size' => $originalSize,
            ];
        }

        $compressedSize = (int) filesize($fullOutputPath);
        if ($compressedSize <= 0 || $compressedSize >= $originalSize) {
            @unlink($fullOutputPath);

            return [
                'path' => $relativePath,
                'compressed' => false,
                'original_size' => $originalSize,
                'compressed_size' => $originalSize,
            ];
        }

        @unlink($fullInputPath);
        if (! @rename($fullOutputPath, $fullFinalPath)) {
            $disk->move($tempRelativePath, $finalRelativePath);
        }

        return [
            'path' => $finalRelativePath,
            'compressed' => true,
            'original_size' => $originalSize,
            'compressed_size' => $compressedSize,
        ];
    }

    public function findFfmpegBinary(): ?string
    {
        $configured = env('FFMPEG_PATH');
        if (is_string($configured) && $configured !== '' && is_file($configured)) {
            return $configured;
        }

        $candidates = [];

        if (PHP_OS_FAMILY === 'Windows') {
            $localAppData = getenv('LOCALAPPDATA') ?: '';
            if ($localAppData !== '') {
                $candidates[] = $localAppData.'\\Microsoft\\WinGet\\Links\\ffmpeg.exe';
                $wingetPackages = glob($localAppData.'\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg*\\*\\bin\\ffmpeg.exe') ?: [];
                foreach ($wingetPackages as $match) {
                    $candidates[] = $match;
                }
            }
            $candidates[] = 'C:\\ffmpeg\\bin\\ffmpeg.exe';
            $candidates[] = 'C:\\ProgramData\\chocolatey\\bin\\ffmpeg.exe';
        } else {
            $candidates[] = '/usr/bin/ffmpeg';
            $candidates[] = '/usr/local/bin/ffmpeg';
        }

        foreach ($candidates as $path) {
            if (is_file($path)) {
                return $path;
            }
        }

        $finder = new Process([PHP_OS_FAMILY === 'Windows' ? 'where' : 'which', 'ffmpeg']);
        $finder->setTimeout(5);
        $finder->run();
        if ($finder->isSuccessful()) {
            $line = trim(strtok($finder->getOutput(), "\r\n") ?: '');
            if ($line !== '' && is_file($line)) {
                return $line;
            }
        }

        return null;
    }
}
