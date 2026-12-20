<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('inventory_movements', function (Blueprint $table) {
            $table->foreignId('sale_id')->nullable()->constrained()->nullOnDelete()->after('supply_id');
            $table->index(['sale_id', 'movement_type']);
        });
    }

    public function down(): void
    {
        Schema::table('inventory_movements', function (Blueprint $table) {
            $table->dropIndex(['sale_id', 'movement_type']);
            $table->dropForeign(['sale_id']);
            $table->dropColumn('sale_id');
        });
    }
};
