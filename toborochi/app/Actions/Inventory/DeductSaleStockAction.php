<?php

namespace App\Actions\Inventory;

use App\DataTransferObjects\QuotedConsumption;
use App\Enums\InventoryMovementType;
use App\Exceptions\InsufficientStockException;
use App\Models\InventoryMovement;
use App\Models\Sale;
use App\Models\Supply;
use App\Models\User;
use Illuminate\Support\Collection;

final class DeductSaleStockAction
{
    /**
     * Descuenta porciones al iniciar un pedido y marca la venta como descontada.
     *
     * @param  array<int, QuotedConsumption>  $consumption
     */
    public function deduct(Sale $sale, array $consumption, User $actor, string $notes): void
    {
        $required = [];
        $names = [];
        foreach ($consumption as $line) {
            $required[$line->supplyId] = $line->quantityPortions;
            $names[$line->supplyId] = $line->supplyName;
        }

        $supplies = $this->lockSupplies(array_keys($required));
        $this->assertSufficient($supplies, $required, $names);

        foreach ($required as $supplyId => $portions) {
            /** @var Supply $supply */
            $supply = $supplies->get($supplyId);
            $balanceBefore = (string) $supply->stock_portions;
            $balanceAfter = bcsub($balanceBefore, $portions, 2);

            $supply->stock_portions = $balanceAfter;
            $supply->save();

            $this->record($sale, $supply, $actor, InventoryMovementType::Venta, '-'.$portions, $balanceAfter, $notes);
        }

        $sale->stock_deducted_at = now();
        $sale->save();
    }

    /**
     * Ajusta la diferencia de porciones cuando se edita un pedido que ya descontó stock.
     *
     * @param  array<int, QuotedConsumption>  $newConsumption
     */
    public function reconcile(Sale $sale, array $newConsumption, User $actor, string $notes): void
    {
        $deducted = $this->deductedBySale($sale);
        $required = [];
        $names = [];
        foreach ($newConsumption as $line) {
            $required[$line->supplyId] = $line->quantityPortions;
            $names[$line->supplyId] = $line->supplyName;
        }

        $deltas = [];
        foreach (array_unique(array_merge(array_keys($deducted), array_keys($required))) as $supplyId) {
            $delta = bcsub($required[$supplyId] ?? '0.00', $deducted[$supplyId] ?? '0.00', 2);
            if (bccomp($delta, '0.00', 2) !== 0) {
                $deltas[$supplyId] = $delta;
            }
        }

        if ($deltas === []) {
            $sale->stock_deducted_at = now();
            $sale->save();

            return;
        }

        $supplies = $this->lockSupplies(array_keys($deltas));
        $positive = [];
        foreach ($deltas as $supplyId => $delta) {
            if (bccomp($delta, '0.00', 2) === 1) {
                $positive[$supplyId] = $delta;
            }
        }

        if ($positive !== []) {
            $this->assertSufficient($supplies, $positive, $names);
        }

        foreach ($deltas as $supplyId => $delta) {
            /** @var Supply $supply */
            $supply = $supplies->get($supplyId);
            $balanceBefore = (string) $supply->stock_portions;
            $isAdditionalDeduction = bccomp($delta, '0.00', 2) === 1;
            $movementQty = $isAdditionalDeduction ? '-'.$delta : ltrim($delta, '-');
            $balanceAfter = $isAdditionalDeduction
                ? bcsub($balanceBefore, $delta, 2)
                : bcadd($balanceBefore, ltrim($delta, '-'), 2);
            $type = $isAdditionalDeduction ? InventoryMovementType::Venta : InventoryMovementType::Devolucion;

            $supply->stock_portions = $balanceAfter;
            $supply->save();

            $this->record($sale, $supply, $actor, $type, $movementQty, $balanceAfter, $notes);
        }

        $sale->stock_deducted_at = now();
        $sale->save();
    }

    /**
     * Repone el saldo neto descontado por un pedido al descartarlo o anularlo.
     */
    public function restore(Sale $sale, User $actor, string $notes): void
    {
        $deducted = $this->deductedBySale($sale);
        $positive = array_filter($deducted, static fn (string $qty): bool => bccomp($qty, '0.00', 2) === 1);

        if ($positive !== []) {
            $supplies = $this->lockSupplies(array_keys($positive));

            foreach ($positive as $supplyId => $portions) {
                /** @var Supply $supply */
                $supply = $supplies->get($supplyId);
                $balanceBefore = (string) $supply->stock_portions;
                $balanceAfter = bcadd($balanceBefore, $portions, 2);

                $supply->stock_portions = $balanceAfter;
                $supply->save();

                $this->record($sale, $supply, $actor, InventoryMovementType::Devolucion, $portions, $balanceAfter, $notes);
            }
        }

        if ($sale->stock_deducted_at !== null) {
            $sale->stock_deducted_at = null;
            $sale->save();
        }
    }

    /**
     * @return array<int, string>
     */
    private function deductedBySale(Sale $sale): array
    {
        $movements = InventoryMovement::query()
            ->where('sale_id', $sale->id)
            ->whereIn('movement_type', [InventoryMovementType::Venta, InventoryMovementType::Devolucion])
            ->get(['supply_id', 'movement_type', 'quantity_portions']);

        $net = [];
        foreach ($movements as $movement) {
            $supplyId = (int) $movement->supply_id;
            $amount = ltrim((string) $movement->quantity_portions, '-');
            $current = $net[$supplyId] ?? '0.00';

            $net[$supplyId] = $movement->movement_type === InventoryMovementType::Venta
                ? bcadd($current, $amount, 2)
                : bcsub($current, $amount, 2);
        }

        return array_filter($net, static fn (string $qty): bool => bccomp($qty, '0.00', 2) !== 0);
    }

    /**
     * @param  array<int>  $supplyIds
     * @return Collection<int, Supply>
     */
    private function lockSupplies(array $supplyIds): Collection
    {
        return Supply::query()
            ->whereIn('id', $supplyIds)
            ->lockForUpdate()
            ->get()
            ->keyBy('id');
    }

    /**
     * @param  array<int, string>  $required
     * @param  array<int, string>  $names
     * @param  Collection<int, Supply>  $supplies
     */
    private function assertSufficient(Collection $supplies, array $required, array $names): void
    {
        $insufficient = [];
        foreach ($required as $supplyId => $portions) {
            $supply = $supplies->get($supplyId);
            $balance = $supply ? (string) $supply->stock_portions : '0.00';

            if (bccomp(bcsub($balance, $portions, 2), '0', 2) === -1) {
                $insufficient[] = [
                    'supply_id' => $supplyId,
                    'supply_name' => $supply?->name ?? ($names[$supplyId] ?? 'Insumo'),
                    'available_portions' => $balance,
                    'required_portions' => $portions,
                ];
            }
        }

        if ($insufficient !== []) {
            throw new InsufficientStockException($insufficient);
        }
    }

    private function record(
        Sale $sale,
        Supply $supply,
        User $actor,
        InventoryMovementType $type,
        string $quantityPortions,
        string $balanceAfter,
        string $notes,
    ): void {
        InventoryMovement::query()->create([
            'supply_id' => $supply->id,
            'purchase_id' => null,
            'sale_id' => $sale->id,
            'user_id' => $actor->id,
            'movement_type' => $type,
            'quantity_portions' => $quantityPortions,
            'balance_after_portions' => $balanceAfter,
            'reference' => $sale->code,
            'notes' => $notes,
            'happened_at' => now(),
        ]);
    }
}
