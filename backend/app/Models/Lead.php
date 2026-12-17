<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Lead extends Model
{
    protected $fillable = [
        'lead_code',
        'user_id',
        'date_added',
        'company_name',
        'country',
        'state',
        'city',
        'lead_type',
        'industry',
        'contact_name',
        'email',
        'mobile_whatsapp',
        'estimated_deal_value',
        'source_type',
        'lead_status',
        'next_follow_up_date',
    ];

    protected function casts(): array
    {
        return [
            'date_added' => 'date:Y-m-d',
            'next_follow_up_date' => 'date:Y-m-d',
            'estimated_deal_value' => 'float',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function activities(): HasMany
    {
        return $this->hasMany(LeadActivity::class);
    }
}
