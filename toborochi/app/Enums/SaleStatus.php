<?php

namespace App\Enums;

enum SaleStatus: string
{
    case Pendiente = 'pendiente';
    case Confirmada = 'confirmada';
    case Descartada = 'descartada';
    case Anulada = 'anulada';

    public function label(): string
    {
        return match ($this) {
            self::Pendiente => 'Pendiente',
            self::Confirmada => 'Confirmada',
            self::Descartada => 'Descartada',
            self::Anulada => 'Anulada',
        };
    }

    public function affectsStock(): bool
    {
        return $this === self::Confirmada;
    }
}
