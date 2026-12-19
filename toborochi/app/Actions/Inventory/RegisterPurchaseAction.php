<?php

namespace App\Actions\Inventory;

use App\DataTransferObjects\RegisterPurchaseData;
use App\Enums\InventoryMovementType;
use App\Models\InventoryMovement;
use App\Models\Purchase;
use App\Models\Supply;
use Illuminate\Support\Facades\DB;

final class RegisterPurchaseAction
{
    public function execute(RegisterPurchaseData $data): Purchase
    {
        return DB::transaction(function () use ($data): Purchase {
            $supply = Supply::query()
                ->whereKey($data->supplyId)
                ->lockForUpdate()
                ->firstOrFail();

            $portionsAdded = bcmul((string) $data->quantityContainers, (string) $supply->yield_per_container, 2);
            $newBalance = bcadd((string) $supply->stock_portions, $portionsAdded, 2);
            $totalCost = bcmul($data->unitCostBs, (string) $data->quantityContainers, 2);

            $purchase = Purchase::query()->create([
                'supply_id' => $supply->id,
                'user_id' => $data->userId,
                'quantity_containers' => $data->quantityContainers,
                'unit_cost_bs' => $data->unitCostBs,
                'total_cost_bs' => $totalCost,
                'purchased_at' => $data->purchasedAt,
                'reference' => $data->reference,
            ]);

            $supply->stock_portions = $newBalance;
            $supply->save();

            InventoryMovement::query()->create([
                'supply_id' => $supply->id,
                'user_id' => $data->userId,
                'movement_type' => InventoryMovementType::Compra,
                'quantity_portions' => $portionsAdded,
                'balance_after_portions' => $newBalance,
                'reference' => $data->reference ?? "Compra #{$purchase->id}",
                'happened_at' => $data->purchasedAt.' 00:00:00',
            ]);

            return $purchase;
        });
    }
}
