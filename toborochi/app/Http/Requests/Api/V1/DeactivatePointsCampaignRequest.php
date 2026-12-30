<?php

namespace App\Http\Requests\Api\V1;

use App\Models\PointsCampaign;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;

final class DeactivatePointsCampaignRequest extends FormRequest
{
    public function authorize(): bool
    {
        return Gate::allows('update', new PointsCampaign);
    }
}
