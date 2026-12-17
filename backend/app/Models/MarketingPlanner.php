<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MarketingPlanner extends Model
{
    protected $fillable = [
        'user_id',
        'name',
        'aim',
        'plan_type',
        'budget',
        'start_date',
        'end_date',
        'primary_goal',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'budget' => 'float',
            'start_date' => 'date:Y-m-d',
            'end_date' => 'date:Y-m-d',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
