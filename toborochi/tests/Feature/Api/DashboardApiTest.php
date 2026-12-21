<?php

use App\Enums\SaleStatus;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\Supply;
use App\Models\User;
use Illuminate\Support\Carbon;

it('returns dashboard summary for admin/owner and blocks assistant', function (): void {
    $owner = User::factory()->propietario()->create();
    $assistant = User::factory()->asistente()->create();

    $this->actingAs($assistant)
        ->getJson('/api/v1/dashboard/summary')
        ->assertForbidden();

    $this->actingAs($owner)
        ->getJson('/api/v1/dashboard/summary')
        ->assertOk()
        ->assertJsonStructure([
            'data' => [
                'date',
                'sales_today' => ['total_bs', 'transactions', 'points_earned'],
                'sales_by_hour',
                'sales_by_seller',
                'sales_by_product',
                'low_stock',
            ],
        ]);
});

it('aggregates confirmed sales for the selected day and lists low stock supplies', function (): void {
    $owner = User::factory()->propietario()->create();
    $seller = User::factory()->asistente()->create(['name' => 'Ana']);

    $day = Carbon::parse('2026-12-20 10:00:00', config('app.timezone'));

    $confirmed = Sale::factory()->create([
        'user_id' => $seller->id,
        'status' => SaleStatus::Confirmada,
        'total_bs' => 50.00,
        'points_earned' => 50.00,
        'confirmed_at' => $day->copy()->setTime(9, 30),
        'created_at' => $day,
    ]);

    SaleItem::factory()->create([
        'sale_id' => $confirmed->id,
        'name_snapshot' => 'Batido Vainilla',
        'quantity' => 2,
        'line_total_bs' => 60.00,
        'sort_order' => 0,
    ]);

    Sale::factory()->create([
        'user_id' => $seller->id,
        'status' => SaleStatus::Pendiente,
        'total_bs' => 999.00,
        'points_earned' => 0,
        'confirmed_at' => null,
        'created_at' => $day,
    ]);

    Sale::factory()->create([
        'user_id' => $seller->id,
        'status' => SaleStatus::Confirmada,
        'total_bs' => 10.00,
        'points_earned' => 10.00,
        'confirmed_at' => $day->copy()->subDay(),
        'created_at' => $day->copy()->subDay(),
    ]);

    Supply::factory()->create([
        'name' => 'Batido Vainilla',
        'stock_portions' => 2,
        'min_stock_portions' => 5,
        'is_active' => true,
    ]);

    $response = $this->actingAs($owner)
        ->getJson('/api/v1/dashboard/summary?date=2026-12-20')
        ->assertOk();

    $data = $response->json('data');

    expect($data['date'])->toBe('2026-12-20');
    expect($data['sales_today']['total_bs'])->toBe('50.00');
    expect($data['sales_today']['transactions'])->toBe(1);
    expect($data['sales_today']['points_earned'])->toBe('50.00');

    expect(collect($data['sales_by_seller'])->firstWhere('seller_name', 'Ana')['total_bs'] ?? null)->toBe('50.00');
    expect(collect($data['sales_by_product'])->firstWhere('name', 'Batido Vainilla')['quantity'] ?? null)->toBe(2);
    expect($data['low_stock'][0]['name'] ?? null)->toBe('Batido Vainilla');
});

it('aggregates confirmed sales for a date range', function (): void {
    $owner = User::factory()->propietario()->create();
    $seller = User::factory()->asistente()->create(['name' => 'Ana']);

    $day1 = Carbon::parse('2026-12-20 10:00:00', config('app.timezone'));
    $day2 = Carbon::parse('2026-12-21 11:00:00', config('app.timezone'));

    $sale1 = Sale::factory()->create([
        'user_id' => $seller->id,
        'status' => SaleStatus::Confirmada,
        'total_bs' => 30.00,
        'points_earned' => 30.00,
        'confirmed_at' => $day1,
        'created_at' => $day1,
    ]);
    SaleItem::factory()->create(['sale_id' => $sale1->id, 'name_snapshot' => 'Té', 'quantity' => 1, 'line_total_bs' => 30.00, 'sort_order' => 0]);

    $sale2 = Sale::factory()->create([
        'user_id' => $seller->id,
        'status' => SaleStatus::Confirmada,
        'total_bs' => 20.00,
        'points_earned' => 20.00,
        'confirmed_at' => $day2,
        'created_at' => $day2,
    ]);
    SaleItem::factory()->create(['sale_id' => $sale2->id, 'name_snapshot' => 'Té', 'quantity' => 1, 'line_total_bs' => 20.00, 'sort_order' => 0]);

    $response = $this->actingAs($owner)
        ->getJson('/api/v1/dashboard/summary?date_from=2026-12-20&date_to=2026-12-21')
        ->assertOk();

    $data = $response->json('data');
    expect($data['date_from'])->toBe('2026-12-20');
    expect($data['date_to'])->toBe('2026-12-21');
    expect($data['sales_today']['total_bs'])->toBe('50.00');
    expect($data['sales_today']['transactions'])->toBe(2);
});
