<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sales', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();
            $table->foreignId('client_id')->constrained()->restrictOnDelete();
            $table->foreignId('user_id')->constrained()->restrictOnDelete();
            $table->string('status')->default('pendiente')->index();
            $table->boolean('is_takeaway')->default(false);
            $table->decimal('takeaway_fee_bs', 10, 2)->default(0);
            $table->decimal('subtotal_bs', 12, 2)->default(0);
            $table->decimal('total_bs', 12, 2)->default(0);
            $table->decimal('points_earned', 12, 2)->default(0);
            $table->timestamp('confirmed_at')->nullable();
            $table->timestamp('discarded_at')->nullable();
            $table->timestamp('canceled_at')->nullable();
            $table->timestamps();

            $table->index(['status', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sales');
    }
};
