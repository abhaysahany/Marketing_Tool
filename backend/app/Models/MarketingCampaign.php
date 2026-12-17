<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MarketingCampaign extends Model
{
    protected $fillable = [
        'campaign_code',
        'strategy_id',
        'name',
        'objective',
        'target_audience',
        'offer_message',
        'channel',
        'funnel_stage',
        'primary_kpi',
        'target_value',
        'actual_result',
        'budget',
        'start_date',
        'end_date',
        'owner',
        'status',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'target_value' => 'float',
            'actual_result' => 'float',
            'budget' => 'float',
            'start_date' => 'date:Y-m-d',
            'end_date' => 'date:Y-m-d',
        ];
    }

    public function strategy(): BelongsTo
    {
        return $this->belongsTo(MarketingStrategy::class, 'strategy_id');
    }

    public function tactics(): HasMany
    {
        return $this->hasMany(MarketingTactic::class, 'campaign_id');
    }
}
