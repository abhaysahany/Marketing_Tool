<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MtCategory;
use App\Models\MtContent;
use App\Models\MtSavedContent;
use App\Models\MtSubcategory;
use App\Services\VideoCompressionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MarketingToolsController extends Controller
{
    public function __construct(private readonly VideoCompressionService $videoCompression) {}
    public function categories(): JsonResponse
    {
        $categories = MtCategory::with('subcategories')
            ->orderBy('name')
            ->get();

        return response()->json(['categories' => $categories]);
    }

    public function storeCategory(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'content_type' => ['required', 'in:both,image,text,video'],
            'status' => ['nullable', 'in:Active,Inactive'],
        ]);

        $slug = Str::slug($validated['name']);
        if (MtCategory::where('slug', $slug)->exists()) {
            $slug .= '-'.Str::lower(Str::random(4));
        }

        $category = MtCategory::create([
            'name' => $validated['name'],
            'slug' => $slug,
            'content_type' => $validated['content_type'],
            'status' => $validated['status'] ?? 'Active',
        ])->load('subcategories');

        return response()->json(['category' => $category], 201);
    }

    public function destroyCategory(MtCategory $category): JsonResponse
    {
        $category->delete();

        return response()->json(['message' => 'Category deleted.']);
    }

    public function storeSubcategory(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category_id' => ['required', 'exists:mt_categories,id'],
            'name' => ['required', 'string', 'max:120'],
        ]);

        $subcategory = MtSubcategory::create([
            'category_id' => $validated['category_id'],
            'name' => $validated['name'],
            'slug' => Str::slug($validated['name']),
        ])->load('category:id,name');

        return response()->json(['subcategory' => $subcategory], 201);
    }

    public function destroySubcategory(MtSubcategory $subcategory): JsonResponse
    {
        $subcategory->delete();

        return response()->json(['message' => 'Subcategory deleted.']);
    }

    public function contents(Request $request): JsonResponse
    {
        $query = MtContent::with(['category:id,name', 'subcategory:id,name', 'submitter:id,name'])
            ->where('approval_status', 'approved')
            ->latest('id');

        if ($request->filled('content_type')) {
            $query->where('content_type', $request->string('content_type'));
        }
        if ($request->filled('category_id')) {
            $query->where('category_id', $request->integer('category_id'));
        }
        if ($request->filled('subcategory_id')) {
            $query->where('subcategory_id', $request->integer('subcategory_id'));
        }
        if ($request->filled('search')) {
            $s = '%'.$request->string('search').'%';
            $query->where(function ($q) use ($s) {
                $q->where('title', 'like', $s)
                    ->orWhere('text_body', 'like', $s)
                    ->orWhere('default_caption', 'like', $s);
            });
        }

        return response()->json(['contents' => $query->get()]);
    }

    public function storeContent(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category_id' => ['required', 'exists:mt_categories,id'],
            'subcategory_id' => ['nullable', 'exists:mt_subcategories,id'],
            'content_type' => ['required', 'in:text,image,video'],
            'title' => ['required', 'string', 'max:180'],
            'text_body' => ['required_if:content_type,text', 'nullable', 'string'],
            'default_caption' => ['nullable', 'string', 'max:255'],
            'image' => ['required_if:content_type,image', 'nullable', 'image', 'max:4096'],
            'video' => ['nullable', 'file', 'mimetypes:video/mp4,video/webm,video/quicktime', 'max:51200'],
            'video_url' => ['nullable', 'url', 'max:500'],
        ]);

        if ($validated['content_type'] === 'video' && ! $request->hasFile('video') && empty($validated['video_url'])) {
            return response()->json([
                'message' => 'Please upload a video file or provide a YouTube video URL.',
            ], 422);
        }

        $mediaPath = null;
        $compression = null;
        if ($validated['content_type'] === 'image' && $request->hasFile('image')) {
            $stored = $request->file('image')->store('mt-contents', 'public');
            $mediaPath = '/storage/'.$stored;
        } elseif ($validated['content_type'] === 'video') {
            if ($request->hasFile('video')) {
                [$mediaPath, $compression] = $this->storeAndCompressVideo($request);
            } else {
                $mediaPath = $validated['video_url'];
            }
        }

        $isAdmin = (bool) $request->user()?->is_admin;

        $content = MtContent::create([
            'category_id' => $validated['category_id'],
            'subcategory_id' => $validated['subcategory_id'] ?? null,
            'content_type' => $validated['content_type'],
            'title' => $validated['title'],
            'text_body' => $validated['text_body'] ?? null,
            'image_path' => $mediaPath,
            'default_caption' => $validated['default_caption'] ?? null,
            'approval_status' => $isAdmin ? 'approved' : 'pending',
            'submitted_by' => $isAdmin ? null : $request->user()?->id,
            'created_by' => $request->user()?->id,
        ])->load(['category:id,name', 'subcategory:id,name']);

        return response()->json([
            'content' => $content,
            'compression' => $compression,
        ], 201);
    }

    public function mySubmissions(Request $request): JsonResponse
    {
        $items = MtContent::with(['category:id,name', 'subcategory:id,name'])
            ->where('submitted_by', $request->user()->id)
            ->latest('id')
            ->get();

        return response()->json(['submissions' => $items]);
    }

    public function submitContent(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category_id' => ['required', 'exists:mt_categories,id'],
            'subcategory_id' => ['nullable', 'exists:mt_subcategories,id'],
            'content_type' => ['required', 'in:text,image,video'],
            'title' => ['required', 'string', 'max:180'],
            'text_body' => ['required_if:content_type,text', 'nullable', 'string'],
            'default_caption' => ['nullable', 'string', 'max:255'],
            'image' => ['required_if:content_type,image', 'nullable', 'image', 'max:4096'],
            'video' => ['nullable', 'file', 'mimetypes:video/mp4,video/webm,video/quicktime', 'max:51200'],
            'video_url' => ['nullable', 'url', 'max:500'],
        ]);

        if ($validated['content_type'] === 'video' && ! $request->hasFile('video') && empty($validated['video_url'])) {
            return response()->json([
                'message' => 'Please upload a video file or provide a YouTube video URL.',
            ], 422);
        }

        $mediaPath = null;
        $compression = null;
        if ($validated['content_type'] === 'image' && $request->hasFile('image')) {
            $stored = $request->file('image')->store('mt-contents', 'public');
            $mediaPath = '/storage/'.$stored;
        } elseif ($validated['content_type'] === 'video') {
            if ($request->hasFile('video')) {
                [$mediaPath, $compression] = $this->storeAndCompressVideo($request);
            } else {
                $mediaPath = $validated['video_url'];
            }
        }

        $content = MtContent::create([
            'category_id' => $validated['category_id'],
            'subcategory_id' => $validated['subcategory_id'] ?? null,
            'content_type' => $validated['content_type'],
            'title' => $validated['title'],
            'text_body' => $validated['text_body'] ?? null,
            'image_path' => $mediaPath,
            'default_caption' => $validated['default_caption'] ?? null,
            'approval_status' => $request->user()->is_admin ? 'approved' : 'pending',
            'submitted_by' => $request->user()->is_admin ? null : $request->user()->id,
            'created_by' => $request->user()->id,
        ])->load(['category:id,name', 'subcategory:id,name']);

        return response()->json([
            'submission' => $content,
            'compression' => $compression,
        ], 201);
    }

    /**
     * Store an uploaded video on the public disk and compress it via FFmpeg.
     *
     * @return array{0: string, 1: array{path: string, compressed: bool, original_size: int, compressed_size: int}}
     */
    private function storeAndCompressVideo(Request $request): array
    {
        $stored = $request->file('video')->store('mt-videos', 'public');
        $result = $this->videoCompression->compressPublicVideo($stored);

        return ['/storage/'.$result['path'], $result];
    }

    public function approvals(Request $request): JsonResponse
    {
        $query = MtContent::with(['category:id,name', 'subcategory:id,name', 'submitter:id,name,email'])
            ->whereNotNull('submitted_by')
            ->whereHas('submitter', fn ($q) => $q->where('is_admin', false))
            ->latest('id');

        if ($request->filled('status')) {
            $query->where('approval_status', $request->string('status'));
        }
        if ($request->filled('content_type')) {
            $query->where('content_type', $request->string('content_type'));
        }

        return response()->json(['approvals' => $query->get()]);
    }

    public function approveContent(MtContent $content): JsonResponse
    {
        $content->update([
            'approval_status' => 'approved',
            'rejection_reason' => null,
        ]);

        return response()->json(['content' => $content->load(['category:id,name', 'subcategory:id,name', 'submitter:id,name,email'])]);
    }

    public function rejectContent(Request $request, MtContent $content): JsonResponse
    {
        $validated = $request->validate([
            'rejection_reason' => ['nullable', 'string', 'max:255'],
        ]);

        $content->update([
            'approval_status' => 'rejected',
            'rejection_reason' => $validated['rejection_reason'] ?? 'Rejected by Admin.',
        ]);

        return response()->json(['content' => $content->load(['category:id,name', 'subcategory:id,name', 'submitter:id,name,email'])]);
    }

    public function destroyContent(MtContent $content): JsonResponse
    {
        if ($content->image_path && str_starts_with($content->image_path, '/storage/')) {
            Storage::disk('public')->delete(substr($content->image_path, strlen('/storage/')));
        }
        $content->delete();

        return response()->json(['message' => 'Content deleted.']);
    }

    public function library(Request $request): JsonResponse
    {
        $query = MtSavedContent::with(['category:id,name', 'subcategory:id,name'])
            ->where('user_id', $request->user()->id)
            ->latest('id');

        if ($request->filled('content_type')) {
            $query->where('content_type', $request->string('content_type'));
        }
        if ($request->filled('category_id')) {
            $query->where('category_id', $request->integer('category_id'));
        }
        if ($request->filled('search')) {
            $s = '%'.$request->string('search').'%';
            $query->where(function ($q) use ($s) {
                $q->where('title', 'like', $s)
                    ->orWhere('text_body', 'like', $s);
            });
        }

        return response()->json(['items' => $query->get()]);
    }

    public function saveToLibrary(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'source_content_id' => ['nullable', 'exists:mt_contents,id'],
            'category_id' => ['nullable', 'exists:mt_categories,id'],
            'subcategory_id' => ['nullable', 'exists:mt_subcategories,id'],
            'content_type' => ['required', 'in:text,image'],
            'title' => ['required', 'string', 'max:180'],
            'text_body' => ['required_if:content_type,text', 'nullable', 'string'],
            'image_data' => ['nullable', 'string'],
            'image_path' => ['nullable', 'string', 'max:500'],
            'meta' => ['nullable', 'array'],
        ]);

        $imagePath = $validated['image_path'] ?? null;

        if ($validated['content_type'] === 'image' && ! empty($validated['image_data'])) {
            if (preg_match('/^data:image\/(\w+);base64,/', $validated['image_data'], $matches)) {
                $ext = strtolower($matches[1]) === 'jpeg' ? 'jpg' : strtolower($matches[1]);
                $binary = base64_decode(substr($validated['image_data'], strpos($validated['image_data'], ',') + 1));
                if ($binary !== false) {
                    $fileName = 'mt-saved/'.Str::uuid().'.'.$ext;
                    Storage::disk('public')->put($fileName, $binary);
                    $imagePath = '/storage/'.$fileName;
                }
            }
        }

        $saved = MtSavedContent::create([
            'user_id' => $request->user()->id,
            'source_content_id' => $validated['source_content_id'] ?? null,
            'category_id' => $validated['category_id'] ?? null,
            'subcategory_id' => $validated['subcategory_id'] ?? null,
            'content_type' => $validated['content_type'],
            'title' => $validated['title'],
            'text_body' => $validated['text_body'] ?? null,
            'image_path' => $imagePath,
            'meta' => $validated['meta'] ?? null,
        ])->load(['category:id,name', 'subcategory:id,name']);

        return response()->json(['item' => $saved], 201);
    }

    public function createShareLink(Request $request, MtSavedContent $savedContent): JsonResponse
    {
        if ($savedContent->user_id !== $request->user()->id && ! $request->user()->is_admin) {
            abort(403, 'Forbidden.');
        }

        $validated = $request->validate([
            'caption' => ['nullable', 'string'],
        ]);

        $meta = $savedContent->meta ?? [];
        $meta['share_caption'] = $validated['caption'] ?? $savedContent->text_body ?? $savedContent->title;
        $savedContent->update(['meta' => $meta]);

        return response()->json([
            'share_url' => url("/share/template/{$savedContent->id}"),
        ]);
    }

    public function destroyLibraryItem(Request $request, MtSavedContent $savedContent): JsonResponse
    {
        if ($savedContent->user_id !== $request->user()->id && ! $request->user()->is_admin) {
            abort(403, 'Forbidden.');
        }

        if ($savedContent->image_path && str_starts_with($savedContent->image_path, '/storage/')) {
            Storage::disk('public')->delete(substr($savedContent->image_path, strlen('/storage/')));
        }
        $savedContent->delete();

        return response()->json(['message' => 'Saved item deleted.']);
    }
}
