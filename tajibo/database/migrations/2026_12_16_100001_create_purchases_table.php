<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('purchases', function (Blueprint $table) {
            $table->id();
            $table->foreignId('supply_id')->constrained()->restrictOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->unsignedInteger('quantity_containers');
            $table->decimal('unit_cost_bs', 10, 2);
            $table->decimal('total_cost_bs', 12, 2);
            $table->date('purchased_at')->index();
            $table->string('reference')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['supply_id', 'purchased_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('purchases');
    }
};
