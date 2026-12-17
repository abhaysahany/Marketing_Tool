<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AppSetting extends Model
{
    protected $fillable = ['key', 'value'];

    public static function getAllMap(): array
    {
        $defaults = [
            'project_name' => 'Marketing Suite',
            'project_tagline' => 'Top-quality lead generation, personalized lead nurturing, and higher conversion',
            'support_email' => '',
            'logo_url' => '',
            'favicon_url' => '',
        ];

        $stored = static::query()->pluck('value', 'key')->toArray();

        return array_merge($defaults, array_filter($stored, fn ($v) => $v !== null));
    }

    public static function setMany(array $pairs): void
    {
        foreach ($pairs as $key => $value) {
            static::updateOrCreate(
                ['key' => $key],
                ['value' => $value ?? '']
            );
        }
    }
}
