<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MtSavedContent extends Model
{
    protected $fillable = [
        'user_id',
        'source_content_id',
        'category_id',
        'subcategory_id',
        'content_type',
        'title',
        'text_body',
        'image_path',
        'meta',
    ];

    protected function casts(): array
    {
        return [
            'meta' => 'array',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(MtCategory::class, 'category_id');
    }

    public function subcategory(): BelongsTo
    {
        return $this->belongsTo(MtSubcategory::class, 'subcategory_id');
    }
}
