<?php

use App\Models\Client;
use App\Models\Product;
use App\Models\ProductUsage;
use App\Models\ProductVariant;
use App\Models\Supply;
use App\Models\User;

$u = User::factory()->asistente()->create();
$c = Client::factory()->create(['points_balance' => 0]);
$s = Supply::factory()->create(['name' => 'Envase Dbg', 'yield_per_container' => 20, 'stock_portions' => 10, 'min_stock_portions' => 2]);
$p = Product::factory()->create(['name' => 'Batido Nutricional', 'price_bs' => 30, 'points_multiplier' => '1.00', 'max_flavors_per_unit' => 3]);
$v = ProductVariant::factory()->create(['product_id' => $p->id, 'name' => 'Vainilla']);
ProductUsage::factory()->create(['product_id' => $p->id, 'supply_id' => $s->id, 'quantity_portions' => 2]);
echo json_encode(['product_id' => $p->id, 'is_active' => $p->is_active, 'active' => $p->active ?? null, 'fresh_is_active' => $p->fresh()->is_active]);
