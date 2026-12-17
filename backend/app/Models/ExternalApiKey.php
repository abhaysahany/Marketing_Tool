<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ExternalApiKey extends Model
{
    protected $fillable = [
        'created_by',
        'name',
        'key_hash',
        'key_preview',
        'is_active',
        'requests_count',
        'last_used_at',
    ];

    protected $hidden = [
        'key_hash',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'last_used_at' => 'datetime',
    ];

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
