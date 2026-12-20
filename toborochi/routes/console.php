<?php

use App\Actions\CashRegister\CloseCashRegisterAction;
use App\Enums\Role;
use App\Models\User;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::call(function (): void {
    $actor = User::query()->whereIn('role', [Role::Administrador->value, Role::Propietario->value])->orderBy('id')->first();
    if (! $actor) {
        return;
    }

    app(CloseCashRegisterAction::class)->execute(
        actor: $actor,
        countedCashBs: null,
        notes: 'Cierre automático 23:59:59.',
        auto: true,
        businessDate: now()->toDateString(),
    );
})->dailyAt('23:59')->name('cash-register:auto-close')->withoutOverlapping();
