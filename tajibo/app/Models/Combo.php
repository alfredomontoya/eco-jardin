<?php

namespace App\Models;

use Database\Factories\ComboFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'name', 'slug', 'description', 'price_bs', 'visible_en_web',
    'is_promo', 'is_featured', 'points_multiplier', 'is_active',
])]
class Combo extends Model
{
    /** @use HasFactory<ComboFactory> */
    use HasFactory, SoftDeletes;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'price_bs' => 'decimal:2',
            'visible_en_web' => 'boolean',
            'is_promo' => 'boolean',
            'is_featured' => 'boolean',
            'points_multiplier' => 'decimal:2',
            'is_active' => 'boolean',
        ];
    }

    public function items(): HasMany
    {
        return $this->hasMany(ComboItem::class)->orderBy('sort_order');
    }
}
