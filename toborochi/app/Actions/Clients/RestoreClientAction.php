<?php

namespace App\Actions\Clients;

use App\Models\Client;
use App\Models\User;
use Illuminate\Support\Facades\Log;

final class RestoreClientAction
{
    public function execute(Client $client, User $actor): Client
    {
        $client->restore();

        Log::info('Cliente restaurado', [
            'client_id' => $client->id,
            'actor_id' => $actor->id,
            'actor_role' => $actor->role?->value,
        ]);

        return $client->refresh();
    }
}
