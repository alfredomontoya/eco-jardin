<?php

namespace App\Actions\Catalog;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

final class ArchiveCatalogRecordAction
{
    public function execute(Model $model, User $actor): void
    {
        DB::transaction(function () use ($model): void {
            $model->delete();
        });

        Log::info('Registro de catálogo dado de baja', [
            'model' => $model::class,
            'record_id' => $model->getKey(),
            'actor_id' => $actor->id,
            'actor_role' => $actor->role?->value,
        ]);
    }
}
