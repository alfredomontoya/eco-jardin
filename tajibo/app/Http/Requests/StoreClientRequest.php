<?php

namespace App\Http\Requests;

use App\Models\Client;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreClientRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', Client::class) ?? false;
    }

    protected function prepareForValidation(): void
    {
        $ci = $this->input('ci');

        $this->merge([
            'ci' => is_string($ci) && trim($ci) === '' ? null : $ci,
            'nick' => is_string($this->input('nick')) ? trim($this->input('nick')) : $this->input('nick'),
            'nombre_completo' => is_string($this->input('nombre_completo')) ? trim($this->input('nombre_completo')) : $this->input('nombre_completo'),
            'email' => is_string($this->input('email')) && trim($this->input('email')) === '' ? null : $this->input('email'),
            'telefono' => is_string($this->input('telefono')) && trim($this->input('telefono')) === '' ? null : $this->input('telefono'),
            'direccion' => is_string($this->input('direccion')) && trim($this->input('direccion')) === '' ? null : $this->input('direccion'),
        ]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'nombre_completo' => ['required', 'string', 'max:255'],
            'nick' => ['required', 'string', 'max:100', Rule::unique(Client::class, 'nick')],
            'ci' => ['nullable', 'string', 'max:50', Rule::unique(Client::class, 'ci')],
            'email' => ['nullable', 'string', 'lowercase', 'email', 'max:255'],
            'telefono' => ['nullable', 'string', 'max:30'],
            'direccion' => ['nullable', 'string', 'max:500'],
        ];
    }
}
