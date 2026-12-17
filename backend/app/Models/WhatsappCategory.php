<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WhatsappCategory extends Model
{
    protected $fillable = ['name', 'slug', 'icon', 'sort_order', 'is_active'];

    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }

    public function subcategories(): HasMany
    {
        return $this->hasMany(WhatsappSubcategory::class, 'category_id')->orderBy('sort_order')->orderBy('name');
    }

    public function templates(): HasMany
    {
        return $this->hasMany(WhatsappTemplate::class, 'category_id');
    }
}
