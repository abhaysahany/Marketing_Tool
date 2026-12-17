<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MarketingTactic extends Model
{
    protected $fillable = [
        'tactic_code',
        'campaign_id',
        'title',
        'channel_format',
        'execution_details',
        'owner',
        'priority',
        'start_date',
        'due_date',
        'status',
        'effort_hours',
        'output_result',
        'metric_value',
        'next_step',
        'notes',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'effort_hours' => 'float',
            'metric_value' => 'float',
            'start_date' => 'date:Y-m-d',
            'due_date' => 'date:Y-m-d',
        ];
    }

    public function campaign(): BelongsTo
    {
        return $this->belongsTo(MarketingCampaign::class, 'campaign_id');
    }
}
