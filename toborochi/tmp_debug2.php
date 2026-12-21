<?php

use App\Actions\Sales\QuoteSaleAction;
use App\DataTransferObjects\SaleDraftData;
use App\Models\Client;
use App\Models\Product;
use App\Models\ProductUsage;
use App\Models\ProductVariant;
use App\Models\Supply;
use App\Models\User;
use Illuminate\Validation\ValidationException;

$u = User::factory()->asistente()->create();
$c = Client::factory()->create(['points_balance' => 0]);
$s = Supply::factory()->create(['name' => 'Envase', 'yield_per_container' => 20, 'stock_portions' => 10, 'min_stock_portions' => 2]);
$p = Product::factory()->create(['name' => 'Batido', 'price_bs' => 30, 'points_multiplier' => '1.00', 'max_flavors_per_unit' => 3, 'is_active' => true]);
$v = ProductVariant::factory()->create(['product_id' => $p->id, 'name' => 'Vainilla', 'is_active' => true]);
ProductUsage::factory()->create(['product_id' => $p->id, 'supply_id' => $s->id, 'quantity_portions' => 2]);
$payload = ['client_id' => $c->id, 'is_takeaway' => false, 'items' => [['type' => 'producto', 'product_id' => $p->id, 'quantity' => 1, 'variant_ids' => [$v->id]]]];
try {
    $draft = SaleDraftData::fromValidated($payload, $u->id, '0.00');
    $quote = app(QuoteSaleAction::class)->execute($draft);
    echo 'OK total='.$quote->totalBs."\n";
} catch (Throwable $e) {
    echo get_class($e).':'.$e->getMessage()."\n";
    if ($e instanceof ValidationException) {
        print_r($e->errors());
    }
}
