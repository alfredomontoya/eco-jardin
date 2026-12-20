<?php

namespace App\DataTransferObjects;

final readonly class RegisterClientData
{
    public function __construct(
        public string $nombreCompleto,
        public string $nick,
        public ?string $ci,
        public ?string $email,
        public ?string $telefono,
        public ?string $direccion,
    ) {}

    /**
     * @param  array<string, mixed>  $data
     */
    public static function fromArray(array $data): self
    {
        return new self(
            nombreCompleto: trim((string) ($data['nombre_completo'] ?? '')),
            nick: trim((string) ($data['nick'] ?? '')),
            ci: self::nullableText($data['ci'] ?? null),
            email: self::nullableText($data['email'] ?? null),
            telefono: self::nullableText($data['telefono'] ?? null),
            direccion: self::nullableText($data['direccion'] ?? null),
        );
    }

    private static function nullableText(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }

        $trimmed = trim($value);

        return $trimmed === '' ? null : $trimmed;
    }
}
