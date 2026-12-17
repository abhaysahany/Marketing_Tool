<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AppSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class SettingsController extends Controller
{
    public function show(): JsonResponse
    {
        return response()->json([
            'settings' => AppSetting::getAllMap(),
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'project_name' => ['required', 'string', 'max:80'],
            'project_tagline' => ['nullable', 'string', 'max:220'],
            'support_email' => ['nullable', 'email', 'max:120'],
            'logo' => ['nullable', 'file', 'mimes:png,jpg,jpeg,webp,svg', 'max:2048'],
            'favicon' => ['nullable', 'file', 'mimes:png,svg,ico,webp', 'max:1024'],
            'remove_logo' => ['nullable', 'boolean'],
            'remove_favicon' => ['nullable', 'boolean'],
        ]);

        $current = AppSetting::getAllMap();
        $updates = [
            'project_name' => trim($validated['project_name']),
            'project_tagline' => trim($validated['project_tagline'] ?? ''),
            'support_email' => trim($validated['support_email'] ?? ''),
        ];

        if ($request->boolean('remove_logo')) {
            $this->deleteOldPublicFile($current['logo_url'] ?? '');
            $updates['logo_url'] = '';
        }

        if ($request->hasFile('logo')) {
            $this->deleteOldPublicFile($current['logo_url'] ?? '');
            $path = $request->file('logo')->store('branding', 'public');
            $updates['logo_url'] = '/storage/' . $path;
        }

        if ($request->boolean('remove_favicon')) {
            $this->deleteOldPublicFile($current['favicon_url'] ?? '');
            $updates['favicon_url'] = '';
        }

        if ($request->hasFile('favicon')) {
            $this->deleteOldPublicFile($current['favicon_url'] ?? '');
            $path = $request->file('favicon')->store('branding', 'public');
            $updates['favicon_url'] = '/storage/' . $path;
        }

        AppSetting::setMany($updates);

        return response()->json([
            'message' => 'Project settings updated successfully.',
            'settings' => AppSetting::getAllMap(),
        ]);
    }

    private function deleteOldPublicFile(string $url): void
    {
        if (! str_starts_with($url, '/storage/')) {
            return;
        }
        $relative = substr($url, strlen('/storage/'));
        if ($relative && Storage::disk('public')->exists($relative)) {
            Storage::disk('public')->delete($relative);
        }
    }
}
