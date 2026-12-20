<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('point_movements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained()->restrictOnDelete();
            $table->foreignId('sale_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('movement_type')->index();
            $table->decimal('points', 12, 2);
            $table->decimal('balance_after_points', 12, 2);
            $table->string('reference')->nullable();
            $table->dateTime('happened_at')->index();
            $table->timestamps();

            $table->index(['client_id', 'happened_at']);
            $table->index(['sale_id', 'movement_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('point_movements');
    }
};
