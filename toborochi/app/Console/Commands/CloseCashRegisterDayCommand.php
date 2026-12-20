<?php

namespace App\Console\Commands;

use App\Actions\CashRegister\CloseCashRegisterAction;
use App\Enums\Role;
use App\Models\User;
use Illuminate\Console\Command;

class CloseCashRegisterDayCommand extends Command
{
    protected $signature = 'cash-register:close-day {--date=} {--actor-id=}';

    protected $description = 'Cierra automáticamente la caja diaria compartida si sigue abierta.';

    public function handle(CloseCashRegisterAction $action): int
    {
        $actorId = $this->option('actor-id');
        $actor = $actorId
            ? User::query()->find($actorId)
            : User::query()->whereIn('role', [Role::Administrador->value, Role::Propietario->value])->orderBy('id')->first();

        if (! $actor) {
            $this->warn('No hay usuario administrador/propietario para cierre automático.');

            return self::SUCCESS;
        }

        $session = $action->execute(
            actor: $actor,
            countedCashBs: null,
            notes: 'Cierre automático 23:59:59.',
            auto: true,
            businessDate: $this->option('date') ?: now()->toDateString(),
        );

        if (! $session) {
            $this->info('No había caja abierta.');

            return self::SUCCESS;
        }

        $this->info("Caja #{$session->id} cerrada.");

        return self::SUCCESS;
    }
}
