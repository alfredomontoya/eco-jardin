<?php

namespace App\Models;

use App\Enums\ProductCategory;
use Database\Factories\ProductFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'name', 'slug', 'description', 'flavor_color', 'category', 'price_bs', 'visible_en_web',
    'is_promo', 'is_featured', 'points_multiplier', 'max_flavors_per_unit', 'is_active',
])]
class Product extends Model
{
    /** @use HasFactory<ProductFactory> */
    use HasFactory, SoftDeletes;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'category' => ProductCategory::class,
            'price_bs' => 'decimal:2',
            'visible_en_web' => 'boolean',
            'is_promo' => 'boolean',
            'is_featured' => 'boolean',
            'points_multiplier' => 'decimal:2',
            'max_flavors_per_unit' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function variants(): HasMany
    {
        return $this->hasMany(ProductVariant::class);
    }

    public function usages(): HasMany
    {
        return $this->hasMany(ProductUsage::class);
    }
}
