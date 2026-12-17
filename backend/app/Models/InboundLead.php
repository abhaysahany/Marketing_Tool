<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InboundLead extends Model
{
    protected $fillable = [
        'matched_user_id',
        'external_user_id',
        'name',
        'mobile',
        'email',
        'city',
        'state',
        'country',
        'requirement',
        'status',
        'source_ip',
        'raw_payload',
    ];

    protected $casts = [
        'raw_payload' => 'array',
    ];

    public function matchedUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'matched_user_id');
    }
}
