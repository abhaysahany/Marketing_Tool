<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WhatsappSubcategory extends Model
{
    protected $fillable = ['category_id', 'name', 'slug', 'sort_order', 'is_active'];

    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(WhatsappCategory::class, 'category_id');
    }

    public function templates(): HasMany
    {
        return $this->hasMany(WhatsappTemplate::class, 'subcategory_id');
    }
}
