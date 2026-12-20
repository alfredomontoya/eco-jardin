<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cash_register_sessions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('opened_by')->constrained('users')->restrictOnDelete();
            $table->foreignId('closed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->date('business_date')->index();
            $table->string('mode', 32)->default('diaria_compartida');
            $table->string('status', 20)->default('abierta')->index();
            $table->decimal('opening_amount_bs', 12, 2)->default(0);
            $table->decimal('expected_cash_bs', 12, 2)->default(0);
            $table->decimal('expected_qr_bs', 12, 2)->default(0);
            $table->decimal('expected_total_bs', 12, 2)->default(0);
            $table->decimal('counted_cash_bs', 12, 2)->nullable();
            $table->decimal('difference_bs', 12, 2)->nullable();
            $table->timestamp('opened_at');
            $table->timestamp('closed_at')->nullable();
            $table->timestamp('auto_closed_at')->nullable();
            $table->string('notes', 500)->nullable();
            $table->timestamps();

            $table->index(['business_date', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cash_register_sessions');
    }
};
