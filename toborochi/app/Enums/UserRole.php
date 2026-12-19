<?php

namespace App\Enums;

enum UserRole: string
{
    case Administrador = 'administrador';
    case Propietario = 'propietario';
    case Asistente = 'asistente';

    public function label(): string
    {
        return match ($this) {
            self::Administrador => 'Administrador',
            self::Propietario => 'Propietario',
            self::Asistente => 'Asistente',
        };
    }

    public function canDeleteRecords(): bool
    {
        return $this === self::Administrador;
    }
}
