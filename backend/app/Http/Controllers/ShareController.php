<?php

namespace App\Http\Controllers;

use App\Models\MtContent;
use App\Models\MtSavedContent;
use Illuminate\Http\Response;

class ShareController extends Controller
{
    /**
     * Public Open Graph landing page for Facebook, LinkedIn, WhatsApp, and Telegram crawlers.
     */
    public function showTemplate(MtSavedContent $savedContent): Response
    {
        $title = e($savedContent->title);
        $caption = e($savedContent->meta['share_caption'] ?? $savedContent->text_body ?? $savedContent->title);
        $imageUrl = $savedContent->image_path
            ? url($savedContent->image_path)
            : '';
        $pageUrl = url("/share/template/{$savedContent->id}");

        $ogImageTag = $imageUrl
            ? "<meta property=\"og:image\" content=\"{$imageUrl}\" />\n    <meta name=\"twitter:image\" content=\"{$imageUrl}\" />"
            : '';

        $imgPreview = $imageUrl
            ? "<img src=\"{$imageUrl}\" alt=\"{$title}\" style=\"width:100%;max-height:480px;object-fit:contain;border-radius:8px;background:#f8fafc;\" />"
            : '';

        $html = <<<HTML
<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{$title}</title>
    <meta property="og:type" content="article" />
    <meta property="og:url" content="{$pageUrl}" />
    <meta property="og:title" content="{$title}" />
    <meta property="og:description" content="{$caption}" />
    {$ogImageTag}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="{$title}" />
    <meta name="twitter:description" content="{$caption}" />
</head>
<body style="margin:0;padding:32px 16px;font-family:Inter,Arial,sans-serif;background:#f8f9fb;color:#111827;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;padding:24px;box-shadow:0 4px 16px rgba(15,23,42,0.06);">
        {$imgPreview}
        <h1 style="font-size:20px;margin:18px 0 8px;">{$title}</h1>
        <p style="font-size:14.5px;line-height:1.6;color:#4b5563;white-space:pre-wrap;margin:0;">{$caption}</p>
    </div>
</body>
</html>
HTML;

        return response($html, 200)->header('Content-Type', 'text/html');
    }

    public function showVideo(MtContent $content): Response
    {
        $title = e($content->title);
        $caption = e($content->default_caption ?? $content->title);
        $videoUrl = $content->image_path ? url($content->image_path) : '';
        $pageUrl = url("/share/video/{$content->id}");

        $html = <<<HTML
<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{$title}</title>
    <meta property="og:type" content="video.other" />
    <meta property="og:url" content="{$pageUrl}" />
    <meta property="og:title" content="{$title}" />
    <meta property="og:description" content="{$caption}" />
    <meta property="og:video" content="{$videoUrl}" />
</head>
<body style="margin:0;padding:32px 16px;font-family:Inter,Arial,sans-serif;background:#f8f9fb;color:#111827;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;padding:24px;">
        <video src="{$videoUrl}" controls style="width:100%;border-radius:8px;background:#000;"></video>
        <h1 style="font-size:20px;margin:18px 0 8px;">{$title}</h1>
        <p style="font-size:14.5px;line-height:1.6;color:#4b5563;margin:0;">{$caption}</p>
    </div>
</body>
</html>
HTML;

        return response($html, 200)->header('Content-Type', 'text/html');
    }
}
