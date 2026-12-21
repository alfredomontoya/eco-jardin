<?php

use App\Actions\CashRegister\ResolveCashRegisterSessionAction;
use App\Models\User;

$admin = User::factory()->administrador()->create();
$session = app(ResolveCashRegisterSessionAction::class)->execute($admin);
echo json_encode(['id' => $session->id, 'status' => $session->status->value, 'business_date' => (string) $session->business_date, 'date_now' => now()->toDateString()]);
$current = app(ResolveCashRegisterSessionAction::class)->current();
echo "\nCURRENT:".json_encode($current?->id);
