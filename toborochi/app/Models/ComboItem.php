<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['combo_id', 'label', 'quantity', 'sort_order'])]
class ComboItem extends Model
{
    use HasFactory;

    public function combo(): BelongsTo
    {
        return $this->belongsTo(Combo::class);
    }

    public function options(): HasMany
    {
        return $this->hasMany(ComboItemOption::class);
    }
}
