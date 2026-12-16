<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('combo_item_options', function (Blueprint $table) {
            $table->id();
            $table->foreignId('combo_item_id')->constrained()->cascadeOnDelete();
            $table->foreignId('product_id')->constrained()->restrictOnDelete();
            $table->foreignId('product_variant_id')->nullable()->constrained('product_variants')->restrictOnDelete();
            $table->unsignedBigInteger('variant_key')->virtualAs('COALESCE(product_variant_id, 0)');
            $table->timestamps();

            $table->unique(['combo_item_id', 'product_id', 'variant_key'], 'combo_item_option_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('combo_item_options');
    }
};
