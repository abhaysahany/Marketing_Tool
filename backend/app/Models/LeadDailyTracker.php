<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LeadDailyTracker extends Model
{
    protected $fillable = [
        'user_id',
        'track_date',
        'team_member',
        'new_leads',
        'calls_made',
        'emails_messages',
        'follow_ups',
        'meetings',
        'deals_won',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'track_date' => 'date:Y-m-d',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
