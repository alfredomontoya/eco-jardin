<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sale_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sale_id')->constrained()->cascadeOnDelete();
            $table->string('item_type')->index();
            $table->string('name_snapshot');
            $table->foreignId('product_id')->nullable()->constrained()->restrictOnDelete();
            $table->foreignId('combo_id')->nullable()->constrained()->restrictOnDelete();
            $table->unsignedInteger('quantity');
            $table->decimal('unit_price_bs', 10, 2);
            $table->decimal('points_multiplier', 3, 2);
            $table->decimal('line_total_bs', 12, 2);
            $table->decimal('points_earned', 12, 2)->default(0);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();

            $table->index(['sale_id', 'sort_order']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sale_items');
    }
};
