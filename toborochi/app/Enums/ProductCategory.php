<?php

namespace App\Enums;

enum ProductCategory: string
{
    case Batido = 'batido';
    case Te = 'te';
    case Wafle = 'wafle';
    case Otro = 'otro';

    public function label(): string
    {
        return match ($this) {
            self::Batido => 'Batidos',
            self::Te => 'Tés',
            self::Wafle => 'Wafles',
            self::Otro => 'Otros',
        };
    }
}
