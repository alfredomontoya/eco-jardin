<?php

namespace App\Enums;

enum PointMovementType: string
{
    case Acumulacion = 'acumulacion';
    case Canje = 'canje';
    case Ajuste = 'ajuste';
    case Reversion = 'reversion';

    public function label(): string
    {
        return match ($this) {
            self::Acumulacion => 'Acumulación por compra',
            self::Canje => 'Canje',
            self::Ajuste => 'Ajuste',
            self::Reversion => 'Reversión por anulación',
        };
    }
}
