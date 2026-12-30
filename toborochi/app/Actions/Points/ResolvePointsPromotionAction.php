<?php

namespace App\Actions\Points;

use App\Models\PointsCampaign;

final class ResolvePointsPromotionAction
{
    public function execute(): bool
    {
        return PointsCampaign::generatesPoints();
    }
}
