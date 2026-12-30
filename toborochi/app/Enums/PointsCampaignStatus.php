<?php

namespace App\Enums;

enum PointsCampaignStatus: string
{
    case Activa = 'activa';
    case DadaDeBaja = 'dada_de_baja';

    public function label(): string
    {
        return match ($this) {
            self::Activa => 'Activa',
            self::DadaDeBaja => 'Dada de baja',
        };
    }
}
