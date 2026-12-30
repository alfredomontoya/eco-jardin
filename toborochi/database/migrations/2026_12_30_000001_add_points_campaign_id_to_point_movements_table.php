<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('point_movements', function (Blueprint $table) {
            $table->foreignId('points_campaign_id')
                ->nullable()
                ->after('sale_id')
                ->constrained('points_campaigns')
                ->nullOnDelete();
            $table->index(['client_id', 'points_campaign_id', 'happened_at'], 'pm_client_campaign_happened_idx');
        });

        // Backfill: adscribe los movimientos existentes a la campaña vigente
        // según la fecha en que ocurrieron. Sin campaña = regla base (null).
        $campaigns = DB::table('points_campaigns')->orderBy('id')->get();
        if ($campaigns->isEmpty()) {
            return;
        }

        $movements = DB::table('point_movements')
            ->whereNull('points_campaign_id')
            ->get(['id', 'happened_at']);

        foreach ($movements as $movement) {
            $date = substr((string) $movement->happened_at, 0, 10);
            $campaign = $campaigns
                ->filter(fn ($item): bool => $date >= (string) $item->starts_on && $date <= (string) $item->ends_on)
                ->last();

            if ($campaign !== null) {
                DB::table('point_movements')
                    ->where('id', $movement->id)
                    ->update(['points_campaign_id' => $campaign->id]);
            }
        }
    }

    public function down(): void
    {
        Schema::table('point_movements', function (Blueprint $table) {
            $table->dropIndex('pm_client_campaign_happened_idx');
            $table->dropConstrainedForeignId('points_campaign_id');
        });
    }
};
