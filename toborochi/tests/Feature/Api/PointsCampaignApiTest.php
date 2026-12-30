<?php

use App\Models\Client;
use App\Models\PointMovement;
use App\Models\PointsCampaign;
use App\Models\Product;
use App\Models\ProductUsage;
use App\Models\ProductVariant;
use App\Models\Sale;
use App\Models\Supply;
use App\Models\User;
use Illuminate\Support\Carbon;

function pointsCampaignContext(): array
{
    $user = User::factory()->propietario()->create();
    $client = Client::factory()->create(['points_balance' => 0]);
    $supply = Supply::factory()->create([
        'yield_per_container' => 20,
        'stock_portions' => 50,
        'min_stock_portions' => 2,
    ]);
    $product = Product::factory()->create([
        'name' => 'Batido Nutricional',
        'price_bs' => 30,
        'points_multiplier' => '1.00',
        'max_flavors_per_unit' => 3,
    ]);
    $variant = ProductVariant::factory()->create(['product_id' => $product->id, 'name' => 'Vainilla']);

    ProductUsage::factory()->create([
        'product_id' => $product->id,
        'supply_id' => $supply->id,
        'quantity_portions' => 2,
    ]);

    return compact('user', 'client', 'supply', 'product', 'variant');
}

function pointsCampaignPayload(int $clientId, int $productId, int $variantId): array
{
    return [
        'client_id' => $clientId,
        'is_takeaway' => false,
        'items' => [[
            'type' => 'producto',
            'product_id' => $productId,
            'quantity' => 1,
            'variant_ids' => [$variantId],
        ]],
    ];
}

function pointsCampaignConfirmPayload(): array
{
    return ['payments' => ['qr' => 0, 'efectivo' => 30]];
}

it('generates points while the promotion is active and exposes the client balance on the receipt', function (): void {
    ['user' => $user, 'client' => $client, 'product' => $product, 'variant' => $variant] = pointsCampaignContext();

    $this->actingAs($user)->postJson('/api/v1/points-campaign/activate', [
        'name' => 'Promoción de fin de año',
        'starts_on' => today()->toDateString(),
        'ends_on' => today()->addDays(30)->toDateString(),
    ])->assertOk()
        ->assertJsonPath('data.is_generating_points', true)
        ->assertJsonPath('data.status', 'activa');

    $this->actingAs($user)
        ->postJson('/api/v1/sales/quote', pointsCampaignPayload($client->id, $product->id, $variant->id))
        ->assertOk()
        ->assertJsonPath('data.points_earned', '30.00')
        ->assertJsonPath('data.points_promotion_active', true);

    $store = $this->actingAs($user)->postJson('/api/v1/sales', pointsCampaignPayload($client->id, $product->id, $variant->id));
    $saleId = $store->json('data.id');

    $this->actingAs($user)->postJson("/api/v1/sales/{$saleId}/confirm", pointsCampaignConfirmPayload())
        ->assertOk()
        ->assertJsonPath('data.points_earned', '30.00')
        ->assertJsonPath('data.client_points_balance', '30.00')
        ->assertJsonPath('data.client.points_balance', '30.00');

    expect((string) $client->fresh()->points_balance)->toBe('30.00');

    $this->actingAs($user)->getJson("/api/v1/clients/{$client->id}/point-movements")
        ->assertOk()
        ->assertJsonPath('data.0.movement_type', 'acumulacion')
        ->assertJsonPath('data.0.points', '30.00')
        ->assertJsonPath('data.0.balance_after_points', '30.00')
        ->assertJsonPath('meta.points_balance', '30.00');
});

it('stops generating points after the promotion is deactivated without deleting balances or ledger', function (): void {
    ['user' => $user, 'client' => $client, 'product' => $product, 'variant' => $variant] = pointsCampaignContext();

    $this->actingAs($user)->postJson('/api/v1/points-campaign/activate', [
        'name' => 'Promoción temporal',
        'starts_on' => today()->toDateString(),
        'ends_on' => today()->addDays(10)->toDateString(),
    ])->assertOk();

    $this->actingAs($user)->postJson('/api/v1/points-campaign/deactivate')
        ->assertOk()
        ->assertJsonPath('data.status', 'dada_de_baja')
        ->assertJsonPath('data.is_generating_points', false);

    $this->actingAs($user)
        ->postJson('/api/v1/sales/quote', pointsCampaignPayload($client->id, $product->id, $variant->id))
        ->assertOk()
        ->assertJsonPath('data.points_earned', '0.00')
        ->assertJsonPath('data.points_promotion_active', false);

    $store = $this->actingAs($user)->postJson('/api/v1/sales', pointsCampaignPayload($client->id, $product->id, $variant->id));
    $saleId = $store->json('data.id');

    $this->actingAs($user)->postJson("/api/v1/sales/{$saleId}/confirm", pointsCampaignConfirmPayload())
        ->assertOk()
        ->assertJsonPath('data.points_earned', '0.00')
        ->assertJsonPath('data.client_points_balance', '0.00');

    expect((string) $client->fresh()->points_balance)->toBe('0.00');
    $this->assertDatabaseMissing('point_movements', ['sale_id' => $saleId]);
});

it('deactivates points directly from the base rule without deleting balances', function (): void {
    ['user' => $user, 'client' => $client, 'product' => $product, 'variant' => $variant] = pointsCampaignContext();
    $client->forceFill(['points_balance' => 15])->save();

    $this->actingAs($user)->getJson('/api/v1/points-campaign')
        ->assertOk()
        ->assertJsonPath('data.status', 'base')
        ->assertJsonPath('data.is_generating_points', true);

    $this->actingAs($user)->postJson('/api/v1/points-campaign/deactivate')
        ->assertOk()
        ->assertJsonPath('data.status', 'dada_de_baja')
        ->assertJsonPath('data.is_generating_points', false);

    $this->actingAs($user)->postJson('/api/v1/sales/quote', pointsCampaignPayload($client->id, $product->id, $variant->id))
        ->assertOk()
        ->assertJsonPath('data.points_earned', '0.00')
        ->assertJsonPath('data.points_promotion_active', false);

    expect((string) $client->fresh()->points_balance)->toBe('15.00');
    expect(PointsCampaign::query()->count())->toBe(1);
});

it('resumes generating points when the promotion is restarted', function (): void {
    ['user' => $user, 'client' => $client, 'product' => $product, 'variant' => $variant] = pointsCampaignContext();
    $payload = pointsCampaignPayload($client->id, $product->id, $variant->id);

    $this->actingAs($user)->postJson('/api/v1/points-campaign/activate', [
        'name' => 'Campaña 1',
        'starts_on' => today()->toDateString(),
        'ends_on' => today()->addDays(10)->toDateString(),
    ])->assertOk();

    $this->actingAs($user)->postJson('/api/v1/points-campaign/deactivate')->assertOk();

    $this->actingAs($user)->postJson('/api/v1/points-campaign/activate', [
        'name' => 'Campaña reiniciada',
        'starts_on' => today()->toDateString(),
        'ends_on' => today()->addDays(20)->toDateString(),
    ])->assertOk()
        ->assertJsonPath('data.name', 'Campaña reiniciada')
        ->assertJsonPath('data.is_generating_points', true);

    expect(PointsCampaign::query()->count())->toBe(2);

    $this->actingAs($user)->postJson('/api/v1/sales/quote', $payload)
        ->assertOk()
        ->assertJsonPath('data.points_earned', '30.00');
});

it('respects the campaign validity window', function (): void {
    ['user' => $user, 'client' => $client, 'product' => $product, 'variant' => $variant] = pointsCampaignContext();
    $payload = pointsCampaignPayload($client->id, $product->id, $variant->id);

    $this->actingAs($user)->postJson('/api/v1/points-campaign/activate', [
        'name' => 'Próximamente',
        'starts_on' => today()->addDay()->toDateString(),
        'ends_on' => today()->addDays(10)->toDateString(),
    ])->assertOk()->assertJsonPath('data.status', 'finalizada');

    $this->actingAs($user)->postJson('/api/v1/sales/quote', $payload)
        ->assertOk()->assertJsonPath('data.points_earned', '0.00');

    $this->actingAs($user)->postJson('/api/v1/points-campaign/activate', [
        'name' => 'Vigente hoy',
        'starts_on' => today()->subDay()->toDateString(),
        'ends_on' => today()->toDateString(),
    ])->assertOk()->assertJsonPath('data.is_generating_points', true);

    $this->actingAs($user)->postJson('/api/v1/sales/quote', $payload)
        ->assertOk()->assertJsonPath('data.points_earned', '30.00');
});

it('restricts campaign activation and deactivation to Administrador and Propietario', function (): void {
    $assistant = User::factory()->asistente()->create();
    $owner = User::factory()->propietario()->create();
    $admin = User::factory()->administrador()->create();
    $campaign = [
        'name' => 'Promoción',
        'starts_on' => Carbon::today()->toDateString(),
        'ends_on' => Carbon::today()->addDays(15)->toDateString(),
    ];

    $this->actingAs($assistant)->getJson('/api/v1/points-campaign')->assertOk()->assertJsonPath('data.is_generating_points', true);
    $this->actingAs($assistant)->postJson('/api/v1/points-campaign/activate', $campaign)->assertForbidden();
    $this->actingAs($assistant)->postJson('/api/v1/points-campaign/deactivate')->assertForbidden();

    $this->actingAs($owner)->postJson('/api/v1/points-campaign/activate', $campaign)->assertOk();
    $this->actingAs($owner)->postJson('/api/v1/points-campaign/deactivate')->assertOk();

    $this->actingAs($admin)->postJson('/api/v1/points-campaign/activate', $campaign)->assertOk();
    $this->actingAs($admin)->postJson('/api/v1/points-campaign/deactivate')->assertOk();
});

it('validates campaign dates', function (): void {
    $admin = User::factory()->administrador()->create();

    $this->actingAs($admin)->postJson('/api/v1/points-campaign/activate', [
        'name' => 'Fechas inválidas',
        'starts_on' => today()->toDateString(),
        'ends_on' => today()->subDay()->toDateString(),
    ])->assertStatus(422)->assertJsonValidationErrors('ends_on');
});

it('attributes point movements to each campaign and filters the ledger by campaign', function (): void {
    ['user' => $user, 'client' => $client, 'product' => $product, 'variant' => $variant] = pointsCampaignContext();
    $payload = pointsCampaignPayload($client->id, $product->id, $variant->id);

    $first = $this->actingAs($user)->postJson('/api/v1/points-campaign/activate', [
        'name' => 'Campaña anterior',
        'starts_on' => today()->toDateString(),
        'ends_on' => today()->addDays(30)->toDateString(),
    ])->assertOk()->json('data.id');

    $saleOne = $this->actingAs($user)->postJson('/api/v1/sales', $payload)->json('data.id');
    $this->actingAs($user)->postJson("/api/v1/sales/{$saleOne}/confirm", pointsCampaignConfirmPayload())->assertOk();

    $second = $this->actingAs($user)->postJson('/api/v1/points-campaign/activate', [
        'name' => 'Campaña nueva',
        'starts_on' => today()->toDateString(),
        'ends_on' => today()->addDays(30)->toDateString(),
    ])->assertOk()->json('data.id');

    $saleTwo = $this->actingAs($user)->postJson('/api/v1/sales', $payload)->json('data.id');
    $this->actingAs($user)->postJson("/api/v1/sales/{$saleTwo}/confirm", pointsCampaignConfirmPayload())->assertOk();

    expect(PointMovement::query()->where('sale_id', $saleOne)->value('points_campaign_id'))->toBe($first);
    expect(PointMovement::query()->where('sale_id', $saleTwo)->value('points_campaign_id'))->toBe($second);

    $this->actingAs($user)->getJson("/api/v1/clients/{$client->id}/point-movements?campaign={$first}")
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.points_campaign_id', $first)
        ->assertJsonPath('data.0.points_campaign_name', 'Campaña anterior')
        ->assertJsonPath('meta.campaign_points_balance', '30.00')
        ->assertJsonPath('meta.points_balance', '60.00')
        ->assertJsonPath('meta.campaigns.0.name', 'Todas las campañas')
        ->assertJsonPath('meta.campaigns.0.points', '60.00');

    $this->actingAs($user)->getJson("/api/v1/clients/{$client->id}/point-movements?campaign=base")
        ->assertOk()
        ->assertJsonCount(0, 'data')
        ->assertJsonPath('meta.campaign_points_balance', '0.00');

    $this->actingAs($user)->getJson("/api/v1/clients/{$client->id}/point-movements?campaign=all")
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonPath('meta.campaign_points_balance', '60.00');
});

it('keeps base rule movements without campaign and assigns reversions to the original campaign', function (): void {
    ['user' => $user, 'client' => $client, 'product' => $product, 'variant' => $variant] = pointsCampaignContext();
    $payload = pointsCampaignPayload($client->id, $product->id, $variant->id);

    $baseSale = $this->actingAs($user)->postJson('/api/v1/sales', $payload)->json('data.id');
    $this->actingAs($user)->postJson("/api/v1/sales/{$baseSale}/confirm", pointsCampaignConfirmPayload())->assertOk();

    expect(PointMovement::query()->where('sale_id', $baseSale)->value('points_campaign_id'))->toBeNull();

    $campaignId = $this->actingAs($user)->postJson('/api/v1/points-campaign/activate', [
        'name' => 'Campaña con anulación',
        'starts_on' => today()->toDateString(),
        'ends_on' => today()->addDays(15)->toDateString(),
    ])->assertOk()->json('data.id');

    $sale = $this->actingAs($user)->postJson('/api/v1/sales', $payload)->json('data.id');
    $this->actingAs($user)->postJson("/api/v1/sales/{$sale}/confirm", pointsCampaignConfirmPayload())->assertOk();

    $admin = User::factory()->administrador()->create();
    $this->actingAs($admin)->postJson("/api/v1/sales/{$sale}/cancel")->assertOk();

    $reversion = PointMovement::query()->where('sale_id', $sale)->where('movement_type', 'reversion')->firstOrFail();
    expect($reversion->points_campaign_id)->toBe($campaignId);

    $this->actingAs($user)->getJson("/api/v1/clients/{$client->id}/point-movements?campaign=base")
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('meta.campaigns.1.name', 'Regla base (sin campaña)')
        ->assertJsonPath('meta.campaigns.1.points', '30.00');

    $this->actingAs($user)->getJson("/api/v1/clients/{$client->id}/point-movements?campaign={$campaignId}")
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonPath('meta.campaign_points_balance', '0.00');
});

it('lists point movements with signed values and requires authentication', function (): void {
    ['user' => $user, 'client' => $client] = pointsCampaignContext();

    $sale = Sale::factory()->create([
        'client_id' => $client->id,
        'user_id' => $user->id,
        'status' => 'confirmada',
        'subtotal_bs' => 30,
        'total_bs' => 30,
        'takeaway_fee_bs' => 0,
        'points_earned' => 30,
    ]);

    PointMovement::factory()->create([
        'client_id' => $client->id,
        'sale_id' => $sale->id,
        'user_id' => $user->id,
        'movement_type' => 'acumulacion',
        'points' => '30.00',
        'balance_after_points' => '30.00',
        'reference' => $sale->code,
        'happened_at' => now()->subMinute(),
    ]);
    PointMovement::factory()->create([
        'client_id' => $client->id,
        'sale_id' => $sale->id,
        'user_id' => $user->id,
        'movement_type' => 'reversion',
        'points' => '-30.00',
        'balance_after_points' => '0.00',
        'reference' => $sale->code,
        'happened_at' => now(),
    ]);

    $this->getJson("/api/v1/clients/{$client->id}/point-movements")->assertUnauthorized();

    $this->actingAs($user)->getJson("/api/v1/clients/{$client->id}/point-movements")
        ->assertOk()
        ->assertJsonPath('meta.points_balance', '0.00')
        ->assertJsonCount(2, 'data')
        ->assertJsonPath('data.0.movement_type', 'reversion')
        ->assertJsonPath('data.0.points', '-30.00')
        ->assertJsonPath('data.1.movement_type', 'acumulacion');
});
