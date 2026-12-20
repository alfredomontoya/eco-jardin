<?php

namespace App\Http\Requests\Api\V1;

use App\Models\AppSetting;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;

final class UpdateTakeawayFeeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return Gate::allows('update', new AppSetting);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'takeaway_fee_bs' => ['required', 'numeric', 'min:0', 'max:9999'],
        ];
    }
}
