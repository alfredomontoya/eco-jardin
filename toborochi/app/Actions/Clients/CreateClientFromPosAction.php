<?php

namespace App\Actions\Clients;

use App\DataTransferObjects\RegisterClientData;
use App\Models\Client;

final class CreateClientFromPosAction
{
    public function execute(RegisterClientData $data): Client
    {
        return Client::query()->create([
            'nombre_completo' => $data->nombreCompleto,
            'nick' => $data->nick,
            'ci' => $data->ci,
            'email' => $data->email,
            'telefono' => $data->telefono,
            'direccion' => $data->direccion,
        ]);
    }
}
