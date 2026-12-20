<?php

namespace App\Enums;

enum InventoryMovementType: string
{
    case Compra = 'compra';
    case Venta = 'venta';
    case Canje = 'canje';
    case Devolucion = 'devolucion';

    public function label(): string
    {
        return match ($this) {
            self::Compra => 'Compra (entrada)',
            self::Venta => 'Venta (salida)',
            self::Canje => 'Canje (salida)',
            self::Devolucion => 'Devolución (entrada)',
        };
    }

    public function isEntry(): bool
    {
        return $this === self::Compra || $this === self::Devolucion;
    }
}
