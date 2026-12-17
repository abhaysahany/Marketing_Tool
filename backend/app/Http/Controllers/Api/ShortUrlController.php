<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ShortUrl;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ShortUrlController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = ShortUrl::with('user:id,name')->latest('id');
        if (! $request->user()->is_admin) {
            $query->where('user_id', $request->user()->id);
        }

        $items = $query->get()->map(function (ShortUrl $item) {
            $item->short_link = url("/s/{$item->short_code}");
            return $item;
        });

        return response()->json(['short_urls' => $items]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'original_url' => ['required', 'url', 'max:2000'],
            'custom_code' => ['nullable', 'alpha_dash', 'min:3', 'max:40', 'unique:short_urls,short_code'],
            'title' => ['nullable', 'string', 'max:180'],
        ]);

        $code = $validated['custom_code'] ?? $this->generateUniqueCode();

        $shortUrl = ShortUrl::create([
            'user_id' => $request->user()->id,
            'short_code' => $code,
            'original_url' => $validated['original_url'],
            'title' => $validated['title'] ?? null,
            'clicks' => 0,
            'is_active' => true,
        ])->load('user:id,name');

        $shortUrl->short_link = url("/s/{$shortUrl->short_code}");

        return response()->json(['short_url' => $shortUrl], 201);
    }

    public function destroy(Request $request, ShortUrl $shortUrl): JsonResponse
    {
        if (! $request->user()->is_admin && $shortUrl->user_id !== $request->user()->id) {
            abort(403, 'Forbidden.');
        }
        $shortUrl->delete();

        return response()->json(['message' => 'Short URL deleted.']);
    }

    public function redirect(string $code): RedirectResponse
    {
        $shortUrl = ShortUrl::where('short_code', $code)
            ->where('is_active', true)
            ->firstOrFail();

        $shortUrl->increment('clicks');

        return redirect()->away($shortUrl->original_url);
    }

    private function generateUniqueCode(): string
    {
        do {
            $code = Str::random(6);
        } while (ShortUrl::where('short_code', $code)->exists());

        return $code;
    }
}
