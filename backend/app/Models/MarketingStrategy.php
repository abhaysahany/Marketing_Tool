<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MarketingStrategy extends Model
{
    protected $fillable = [
        'strategy_code',
        'name',
        'target_audience',
        'core_offer',
        'primary_goal',
        'kpi_metric',
        'target_value',
        'start_date',
        'end_date',
        'owner',
        'status',
        'notes',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'target_value' => 'float',
            'start_date' => 'date:Y-m-d',
            'end_date' => 'date:Y-m-d',
        ];
    }

    public function campaigns(): HasMany
    {
        return $this->hasMany(MarketingCampaign::class, 'strategy_id');
    }
}
