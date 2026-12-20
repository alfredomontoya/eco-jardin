<?php

namespace App\Http\Requests\Api\V1\Concerns;

use App\Enums\SaleItemType;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Validation\Rule;

trait ValidatesSalePayload
{
    /**
     * @return array<string, mixed>
     */
    protected function saleRules(): array
    {
        return [
            'client_id' => ['nullable', 'integer', 'exists:clients,id', 'prohibits:client,customer_name'],
            'customer_name' => ['nullable', 'string', 'max:120', 'prohibits:client,client_id'],
            'client' => ['nullable', 'array', 'prohibits:client_id,customer_name'],
            'client.nombre_completo' => ['required_with:client', 'string', 'max:255'],
            'client.nick' => ['required_with:client', 'string', 'max:100'],
            'client.ci' => ['nullable', 'string', 'max:50'],
            'client.email' => ['nullable', 'string', 'lowercase', 'email', 'max:255'],
            'client.telefono' => ['nullable', 'string', 'max:30'],
            'client.direccion' => ['nullable', 'string', 'max:500'],
            'is_takeaway' => ['sometimes', 'boolean'],
            'items' => ['required', 'array', 'min:1', 'max:50'],
            'items.*.type' => ['required', Rule::enum(SaleItemType::class)],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:99'],
            'items.*.product_id' => ['required_if:items.*.type,producto', 'nullable', 'integer', 'exists:products,id'],
            'items.*.variant_ids' => ['nullable', 'array'],
            'items.*.variant_ids.*' => ['integer', 'exists:product_variants,id'],
            'items.*.combo_id' => ['required_if:items.*.type,combo', 'nullable', 'integer', 'exists:combos,id'],
            'items.*.options' => ['nullable', 'array'],
            'items.*.options.*.combo_item_id' => ['required', 'integer', 'exists:combo_items,id'],
            'items.*.options.*.product_id' => ['required', 'integer', 'exists:products,id'],
            'items.*.options.*.variant_ids' => ['nullable', 'array'],
            'items.*.options.*.variant_ids.*' => ['integer', 'exists:product_variants,id'],
        ];
    }

    /**
     * @return array<string, string>
     */
    protected function saleMessages(): array
    {
        return [
            'client_id.prohibits' => 'Selecciona un cliente existente o escribe un nombre, no ambos.',
            'customer_name.prohibits' => 'Escribe solo un nombre o selecciona un cliente existente.',
            'client.prohibits' => 'Selecciona un cliente existente o registra uno nuevo, no ambos.',
            'items.required' => 'La venta debe tener al menos un producto.',
            'items.min' => 'La venta debe tener al menos un producto.',
        ];
    }

    protected function prepareSaleForValidation(): void
    {
        if ($this->has('client_id') && $this->input('client_id') === '') {
            $this->merge(['client_id' => null]);
        }
        if ($this->has('customer_name')) {
            $name = trim((string) $this->input('customer_name'));
            $this->merge(['customer_name' => $name !== '' ? $name : null]);
        }
    }

    protected function validateSaleRelations(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            foreach ((array) $this->input('items', []) as $index => $item) {
                $type = $item['type'] ?? null;

                if ($type === SaleItemType::Producto->value) {
                    $this->validateProductItem($validator, $index, $item);
                }

                if ($type === SaleItemType::Combo->value) {
                    $this->validateComboItem($validator, $index, $item);
                }
            }
        });
    }

    /**
     * @param  array<string, mixed>  $item
     */
    private function validateProductItem(Validator $validator, int $index, array $item): void
    {
        if (! empty($item['combo_id'])) {
            $validator->errors()->add("items.$index.combo_id", 'Un producto no debe incluir combo.');
        }

        if (! empty($item['options'])) {
            $validator->errors()->add("items.$index.options", 'Un producto no debe incluir opciones de combo.');
        }

        $variantIds = $item['variant_ids'] ?? [];
        if (! is_array($variantIds)) {
            $validator->errors()->add("items.$index.variant_ids", 'Los sabores deben ser una lista.');
        }
    }

    /**
     * @param  array<string, mixed>  $item
     */
    private function validateComboItem(Validator $validator, int $index, array $item): void
    {
        if (! empty($item['product_id'])) {
            $validator->errors()->add("items.$index.product_id", 'Un combo no debe incluir producto directo.');
        }

        if (! empty($item['variant_ids'])) {
            $validator->errors()->add("items.$index.variant_ids", 'Las variantes se eligen en las opciones del combo.');
        }

        $options = $item['options'] ?? null;
        if (! is_array($options) || $options === []) {
            $validator->errors()->add("items.$index.options", 'El combo debe incluir sus opciones.');
        }
    }
}

