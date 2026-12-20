<?php

namespace App\Models;

use App\Enums\SaleItemType;
use Database\Factories\SaleItemFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'sale_id', 'item_type', 'name_snapshot', 'product_id', 'combo_id',
    'quantity', 'unit_price_bs', 'points_multiplier', 'line_total_bs',
    'points_earned', 'sort_order',
])]
class SaleItem extends Model
{
    /** @use HasFactory<SaleItemFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'item_type' => SaleItemType::class,
            'quantity' => 'integer',
            'unit_price_bs' => 'decimal:2',
            'points_multiplier' => 'decimal:2',
            'line_total_bs' => 'decimal:2',
            'points_earned' => 'decimal:2',
            'sort_order' => 'integer',
        ];
    }

    public function sale(): BelongsTo
    {
        return $this->belongsTo(Sale::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function combo(): BelongsTo
    {
        return $this->belongsTo(Combo::class);
    }

    public function flavors(): HasMany
    {
        return $this->hasMany(SaleItemFlavor::class)->orderBy('sort_order');
    }

    public function options(): HasMany
    {
        return $this->hasMany(SaleItemOption::class)->orderBy('sort_order');
    }
}
