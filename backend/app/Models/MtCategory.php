<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MtCategory extends Model
{
    protected $fillable = ['name', 'slug', 'content_type', 'status'];

    public function subcategories(): HasMany
    {
        return $this->hasMany(MtSubcategory::class, 'category_id')->orderBy('name');
    }

    public function contents(): HasMany
    {
        return $this->hasMany(MtContent::class, 'category_id');
    }
}
