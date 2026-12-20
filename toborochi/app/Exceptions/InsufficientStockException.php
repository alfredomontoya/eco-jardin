<?php

namespace App\Exceptions;

use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

final class InsufficientStockException extends Exception
{
    /**
     * @param  array<int, array<string, string>>  $shortages
     */
    public function __construct(public readonly array $shortages)
    {
        parent::__construct('Stock insuficiente para confirmar la venta.');
    }

    public function render(Request $request): JsonResponse
    {
        $messages = array_map(
            static fn (array $shortage): string => sprintf(
                '%s: solicita %s porciones, disponibles %s.',
                $shortage['supply_name'],
                $shortage['required_portions'],
                $shortage['available_portions'],
            ),
            $this->shortages,
        );

        return response()->json([
            'message' => $this->getMessage(),
            'error_code' => 'insufficient_stock',
            'errors' => ['stock' => $messages],
            'stock' => $this->shortages,
        ], 409);
    }
}

