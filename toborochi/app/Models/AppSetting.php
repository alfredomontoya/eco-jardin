<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['key', 'value'])]
class AppSetting extends Model
{
    public const TAKEAWAY_FEE = 'takeaway_fee_bs';

    public static function getDecimal(string $key, string $default = '0.00'): string
    {
        $setting = static::query()->where('key', $key)->first();

        return $setting?->value !== null && is_numeric($setting->value)
            ? number_format((float) $setting->value, 2, '.', '')
            : $default;
    }

    public static function setDecimal(string $key, string $value): void
    {
        static::query()->updateOrCreate(
            ['key' => $key],
            ['value' => number_format((float) $value, 2, '.', '')],
        );
    }
}
