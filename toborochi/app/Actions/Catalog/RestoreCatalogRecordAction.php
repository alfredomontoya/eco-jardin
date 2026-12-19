<?php

namespace App\Actions\Catalog;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

final class RestoreCatalogRecordAction
{
    public function execute(Model $model, User $actor): Model
    {
        DB::transaction(function () use ($model): void {
            $model->restore();
        });

        Log::info('Registro de catálogo restaurado', [
            'model' => $model::class,
            'record_id' => $model->getKey(),
            'actor_id' => $actor->id,
            'actor_role' => $actor->role?->value,
        ]);

        return $model->refresh();
    }
}
