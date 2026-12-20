<?php

namespace App\Enums;

enum PaymentMethod: string
{
    case Qr = 'qr';
    case Efectivo = 'efectivo';

    public function label(): string
    {
        return match ($this) {
            self::Qr => 'QR',
            self::Efectivo => 'Efectivo',
        };
    }
}
