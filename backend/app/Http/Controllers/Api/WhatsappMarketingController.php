<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\WhatsappCategory;
use App\Models\WhatsappSubcategory;
use App\Models\WhatsappTemplate;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class WhatsappMarketingController extends Controller
{
    public function categories(): JsonResponse
    {
        $categories = WhatsappCategory::where('is_active', true)
            ->with(['subcategories' => fn ($q) => $q->where('is_active', true)])
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();

        return response()->json(['categories' => $categories]);
    }

    public function templates(Request $request): JsonResponse
    {
        $query = WhatsappTemplate::with([
            'category:id,name,slug',
            'subcategory:id,name,slug',
        ])
            ->where('is_active', true)
            ->latest('id');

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
                    ->orWhere('default_additional_text', 'like', $s);
            });
        }

        return response()->json(['templates' => $query->get()]);
    }

    public function storeCategory(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'icon' => ['nullable', 'string', 'max:50'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $slug = Str::slug($validated['name']);
        if (WhatsappCategory::where('slug', $slug)->exists()) {
            $slug .= '-'.Str::lower(Str::random(4));
        }

        $category = WhatsappCategory::create([
            'name' => $validated['name'],
            'slug' => $slug,
            'icon' => $validated['icon'] ?? 'sparkles',
            'sort_order' => $validated['sort_order'] ?? 0,
            'is_active' => true,
        ])->load('subcategories');

        return response()->json(['category' => $category], 201);
    }

    public function destroyCategory(WhatsappCategory $category): JsonResponse
    {
        $category->delete();

        return response()->json(['message' => 'Category deleted.']);
    }

    public function storeSubcategory(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category_id' => ['required', 'exists:whatsapp_categories,id'],
            'name' => ['required', 'string', 'max:120'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $subcategory = WhatsappSubcategory::create([
            'category_id' => $validated['category_id'],
            'name' => $validated['name'],
            'slug' => Str::slug($validated['name']),
            'sort_order' => $validated['sort_order'] ?? 0,
            'is_active' => true,
        ]);

        return response()->json(['subcategory' => $subcategory], 201);
    }

    public function destroySubcategory(WhatsappSubcategory $subcategory): JsonResponse
    {
        $subcategory->delete();

        return response()->json(['message' => 'Subcategory deleted.']);
    }

    public function storeTemplate(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category_id' => ['required', 'exists:whatsapp_categories,id'],
            'subcategory_id' => ['nullable', 'exists:whatsapp_subcategories,id'],
            'title' => ['required', 'string', 'max:160'],
            'default_additional_text' => ['nullable', 'string', 'max:255'],
            'image' => ['required_without:image_url', 'nullable', 'image', 'max:4096'],
            'image_url' => ['required_without:image', 'nullable', 'string', 'max:500'],
        ]);

        $imagePath = $validated['image_url'] ?? '';
        if ($request->hasFile('image')) {
            $stored = $request->file('image')->store('whatsapp-templates', 'public');
            $imagePath = '/storage/'.$stored;
        }

        $template = WhatsappTemplate::create([
            'category_id' => $validated['category_id'],
            'subcategory_id' => $validated['subcategory_id'] ?? null,
            'title' => $validated['title'],
            'image_path' => $imagePath,
            'default_additional_text' => $validated['default_additional_text'] ?? null,
            'is_active' => true,
            'created_by' => $request->user()?->id,
        ])->load(['category:id,name,slug', 'subcategory:id,name,slug']);

        return response()->json(['template' => $template], 201);
    }

    public function destroyTemplate(WhatsappTemplate $template): JsonResponse
    {
        if (str_starts_with($template->image_path, '/storage/')) {
            $relative = substr($template->image_path, strlen('/storage/'));
            Storage::disk('public')->delete($relative);
        }

        $template->delete();

        return response()->json(['message' => 'Template deleted.']);
    }
}
