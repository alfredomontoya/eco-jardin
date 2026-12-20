<?php

namespace App\Enums;

enum SaleItemType: string
{
    case Producto = 'producto';
    case Combo = 'combo';

    public function label(): string
    {
        return match ($this) {
            self::Producto => 'Producto',
            self::Combo => 'Combo',
        };
    }
}
