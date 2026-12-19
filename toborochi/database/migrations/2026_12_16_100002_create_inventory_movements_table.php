<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inventory_movements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('supply_id')->constrained()->restrictOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('movement_type')->index();
            $table->decimal('quantity_portions', 12, 2);
            $table->decimal('balance_after_portions', 12, 2);
            $table->string('reference')->nullable();
            $table->dateTime('happened_at')->index();
            $table->timestamps();

            $table->index(['supply_id', 'happened_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inventory_movements');
    }
};
