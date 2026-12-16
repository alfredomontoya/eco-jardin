<?php

namespace App\Enums;

enum PointsMultiplier: string
{
    case Zero = '0.00';
    case Half = '0.50';
    case One = '1.00';

    public function label(): string
    {
        return match ($this) {
            self::Zero => '0 puntos por Bs',
            self::Half => '0.5 puntos por Bs',
            self::One => '1 punto por Bs',
        };
    }

    public function valueAsFloat(): float
    {
        return (float) $this->value;
    }
}
