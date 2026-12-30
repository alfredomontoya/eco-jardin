<?php

namespace App\Actions\Sales;

use App\Actions\Points\ResolvePointsPromotionAction;
use App\DataTransferObjects\QuotedComboOption;
use App\DataTransferObjects\QuotedConsumption;
use App\DataTransferObjects\QuotedSaleItem;
use App\DataTransferObjects\SaleDraftData;
use App\DataTransferObjects\SaleItemInput;
use App\DataTransferObjects\SaleQuote;
use App\Enums\SaleItemType;
use App\Models\Combo;
use App\Models\ComboItemOption;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Supply;
use App\Services\RecipeResolver;
use Illuminate\Validation\ValidationException;

final class QuoteSaleAction
{
    public function __construct(
        private readonly RecipeResolver $recipes,
        private readonly ResolvePointsPromotionAction $pointsPromotion,
    ) {}

    public function execute(SaleDraftData $data): SaleQuote
    {
        $pointsAllowed = $this->pointsPromotion->execute();
        $items = [];
        $subtotal = '0.00';
        $points = '0.00';
        $requiredBySupply = [];
        $supplyNames = [];

        foreach ($data->items as $index => $item) {
            if ($item->type === SaleItemType::Producto) {
                $quoted = $this->quoteProduct($item, $index, $requiredBySupply, $supplyNames, $pointsAllowed);
                $items[] = $quoted;
                $subtotal = bcadd($subtotal, $quoted->lineTotalBs, 2);
                $points = bcadd($points, $quoted->pointsEarned, 2);

                continue;
            }

            $quoted = $this->quoteCombo($item, $index, $requiredBySupply, $supplyNames, $pointsAllowed);
            $items[] = $quoted;
            $subtotal = bcadd($subtotal, $quoted->lineTotalBs, 2);
            $points = bcadd($points, $quoted->pointsEarned, 2);
        }

        $takeawayFee = $data->isTakeaway ? $data->takeawayFeeBs : '0.00';
        $total = bcadd($subtotal, $takeawayFee, 2);

        $balances = Supply::query()
            ->whereIn('id', array_keys($requiredBySupply))
            ->get(['id', 'name', 'stock_portions'])
            ->keyBy('id');

        $consumption = [];
        foreach ($requiredBySupply as $supplyId => $portions) {
            $supply = $balances->get($supplyId);
            $available = $supply ? (string) $supply->stock_portions : '0.00';

            $consumption[] = new QuotedConsumption(
                supplyId: $supplyId,
                supplyName: $supply?->name ?? ($supplyNames[$supplyId] ?? 'Insumo'),
                quantityPortions: $portions,
                availablePortions: $available,
                sufficient: bccomp($available, $portions, 2) >= 0,
            );
        }

        return new SaleQuote(
            items: $items,
            consumption: $consumption,
            subtotalBs: $subtotal,
            takeawayFeeBs: $takeawayFee,
            totalBs: $total,
            pointsEarned: $points,
            pointsPromotionActive: $pointsAllowed,
        );
    }

    /**
     * @param  array<int, string>  $requiredBySupply
     * @param  array<int, string>  $supplyNames
     */
    private function quoteProduct(SaleItemInput $item, int $index, array &$requiredBySupply, array &$supplyNames, bool $pointsAllowed): QuotedSaleItem
    {
        $product = Product::query()->find($item->productId);

        if (! $product || ! $product->is_active) {
            throw ValidationException::withMessages(["items.$index.product_id" => 'El producto no está disponible.']);
        }

        $variantIds = array_values(array_unique($item->variantIds));
        $maxFlavors = max(1, min(3, (int) $product->max_flavors_per_unit));
        $hasConfiguredVariants = $product->relationLoaded('variants')
            ? $product->variants->where('is_active', true)->isNotEmpty()
            : $product->variants()->where('is_active', true)->exists();

        // Producto por sabor (sin variantes configuradas): no se selecciona variante.
        // Compatibilidad legacy: si hay variantes configuradas, se mantiene la selección (1..max).
        $minFlavors = ($maxFlavors <= 1 && ! $hasConfiguredVariants) ? 0 : 1;

        if (count($variantIds) < $minFlavors || count($variantIds) > $maxFlavors) {
            $message = $maxFlavors <= 1
                ? 'Este producto no permite combinar sabores.'
                : "Debes elegir entre 1 y {$maxFlavors} sabores.";

            throw ValidationException::withMessages([
                "items.$index.variant_ids" => $message,
            ]);
        }

        if ($variantIds !== []) {
            $variants = ProductVariant::query()
                ->where('product_id', $product->id)
                ->whereIn('id', $variantIds)
                ->where('is_active', true)
                ->get(['id', 'name']);

            if ($variants->count() !== count($variantIds)) {
                throw ValidationException::withMessages(["items.$index.variant_ids" => 'Uno o más sabores no pertenecen al producto o están inactivos.']);
            }
        }

        foreach ($this->recipes->forProduct($product, (string) $item->quantity) as $portion) {
            $this->addRequirement($requiredBySupply, $supplyNames, $portion->supplyId, $portion->supplyName, $portion->quantityPortions);
        }

        $unit = number_format((float) $product->price_bs, 2, '.', '');
        $line = bcmul($unit, (string) $item->quantity, 2);
        $points = $pointsAllowed ? bcmul($line, (string) $product->points_multiplier, 2) : '0.00';

        return new QuotedSaleItem(
            type: SaleItemType::Producto,
            name: $product->name,
            quantity: $item->quantity,
            unitPriceBs: $unit,
            pointsMultiplier: (string) $product->points_multiplier,
            lineTotalBs: $line,
            pointsEarned: $points,
            productId: $product->id,
            comboId: null,
            variantIds: $variantIds,
            selectedOptions: [],
            sortOrder: $index,
        );
    }

    /**
     * @param  array<int, string>  $requiredBySupply
     * @param  array<int, string>  $supplyNames
     */
    private function quoteCombo(SaleItemInput $item, int $index, array &$requiredBySupply, array &$supplyNames, bool $pointsAllowed): QuotedSaleItem
    {
        $combo = Combo::query()->with(['items.options.product', 'items.options.variant'])->find($item->comboId);

        if (! $combo || ! $combo->is_active) {
            throw ValidationException::withMessages(["items.$index.combo_id" => 'El combo no está disponible.']);
        }

        $selectedIds = array_values(array_unique($item->optionIds));
        $quotedOptions = [];

        foreach ($combo->items as $comboItem) {
            $matches = $comboItem->options->whereIn('id', $selectedIds);

            if ($matches->count() !== (int) $comboItem->quantity) {
                throw ValidationException::withMessages(["items.$index.option_ids" => "Debes elegir exactamente {$comboItem->quantity} opción(es) para {$comboItem->label}."]);
            }

            foreach ($matches as $option) {
                /** @var ComboItemOption $option */
                $product = $option->product;
                $variant = $option->variant;

                if (! $product || ! $product->is_active) {
                    throw ValidationException::withMessages(["items.$index.option_ids" => 'Una opción del combo no está disponible.']);
                }

                if ($variant && ((int) $variant->product_id !== (int) $product->id || ! $variant->is_active)) {
                    throw ValidationException::withMessages(["items.$index.option_ids" => 'El sabor seleccionado no es válido.']);
                }

                foreach ($this->recipes->forProduct($product, (string) $item->quantity) as $portion) {
                    $this->addRequirement($requiredBySupply, $supplyNames, $portion->supplyId, $portion->supplyName, $portion->quantityPortions);
                }

                $quotedOptions[] = new QuotedComboOption(
                    optionId: (int) $option->id,
                    comboItemId: (int) $comboItem->id,
                    productId: (int) $product->id,
                    productVariantId: $variant?->id ? (int) $variant->id : null,
                    productName: $product->name,
                    variantName: $variant?->name,
                );
            }
        }

        $unit = number_format((float) $combo->price_bs, 2, '.', '');
        $line = bcmul($unit, (string) $item->quantity, 2);
        $points = $pointsAllowed ? bcmul($line, (string) $combo->points_multiplier, 2) : '0.00';

        return new QuotedSaleItem(
            type: SaleItemType::Combo,
            name: $combo->name,
            quantity: $item->quantity,
            unitPriceBs: $unit,
            pointsMultiplier: (string) $combo->points_multiplier,
            lineTotalBs: $line,
            pointsEarned: $points,
            productId: null,
            comboId: $combo->id,
            variantIds: [],
            selectedOptions: $quotedOptions,
            sortOrder: $index,
        );
    }

    /**
     * @param  array<int, string>  $requiredBySupply
     * @param  array<int, string>  $supplyNames
     */
    private function addRequirement(array &$requiredBySupply, array &$supplyNames, int $supplyId, string $name, string $portions): void
    {
        $current = $requiredBySupply[$supplyId] ?? '0.00';
        $requiredBySupply[$supplyId] = bcadd($current, $portions, 2);
        $supplyNames[$supplyId] = $name;
    }
}
