<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::getDriverName() === 'sqlite') {
            $this->rebuildSalesTableForSqlite();

            return;
        }

        Schema::table('sales', function (Blueprint $table): void {
            $table->string('customer_name', 120)->nullable()->after('client_id');
            $table->foreignId('cash_register_session_id')
                ->nullable()
                ->after('user_id')
                ->constrained('cash_register_sessions')
                ->nullOnDelete();
            $table->decimal('paid_total_bs', 12, 2)->default(0)->after('total_bs');
            $table->decimal('change_bs', 12, 2)->default(0)->after('paid_total_bs');
            $table->dropForeign(['client_id']);
        });

        Schema::table('sales', function (Blueprint $table): void {
            $table->unsignedBigInteger('client_id')->nullable()->change();
            $table->foreign('client_id')->references('id')->on('clients')->restrictOnDelete();
        });
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'sqlite') {
            // Down not needed in tests.
            return;
        }

        Schema::table('sales', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('cash_register_session_id');
            $table->dropColumn(['customer_name', 'paid_total_bs', 'change_bs']);
            $table->dropForeign(['client_id']);
        });

        Schema::table('sales', function (Blueprint $table): void {
            $table->unsignedBigInteger('client_id')->nullable(false)->change();
            $table->foreign('client_id')->references('id')->on('clients')->restrictOnDelete();
        });
    }

    private function rebuildSalesTableForSqlite(): void
    {
        DB::statement('PRAGMA foreign_keys=OFF');
        DB::statement('DROP TABLE IF EXISTS sales_new');

        DB::statement('CREATE TABLE sales_new (
            id integer primary key autoincrement not null,
            code varchar not null,
            client_id integer null,
            customer_name varchar null,
            user_id integer not null,
            cash_register_session_id integer null,
            status varchar not null default \'pendiente\',
            is_takeaway tinyint(1) not null default 0,
            takeaway_fee_bs numeric not null default 0,
            subtotal_bs numeric not null default 0,
            total_bs numeric not null default 0,
            paid_total_bs numeric not null default 0,
            change_bs numeric not null default 0,
            points_earned numeric not null default 0,
            confirmed_at datetime null,
            discarded_at datetime null,
            canceled_at datetime null,
            created_at datetime null,
            updated_at datetime null,
            foreign key(client_id) references clients(id) on delete restrict,
            foreign key(user_id) references users(id) on delete restrict,
            foreign key(cash_register_session_id) references cash_register_sessions(id) on delete set null
        )');

        DB::statement("INSERT INTO sales_new (
            id, code, client_id, customer_name, user_id, cash_register_session_id, status, is_takeaway,
            takeaway_fee_bs, subtotal_bs, total_bs, paid_total_bs, change_bs, points_earned,
            confirmed_at, discarded_at, canceled_at, created_at, updated_at
        ) SELECT
            id, code, client_id, NULL, user_id, NULL, status, is_takeaway,
            takeaway_fee_bs, subtotal_bs, total_bs, 0, 0, points_earned,
            confirmed_at, discarded_at, canceled_at, created_at, updated_at
        FROM sales");

        DB::statement('DROP TABLE sales');
        DB::statement('ALTER TABLE sales_new RENAME TO sales');
        DB::statement('CREATE UNIQUE INDEX sales_code_unique ON sales (code)');
        DB::statement('CREATE INDEX sales_status_index ON sales (status)');
        DB::statement('CREATE INDEX sales_status_created_at_index ON sales (status, created_at)');
        DB::statement('CREATE INDEX sales_client_id_foreign ON sales (client_id)');
        DB::statement('CREATE INDEX sales_user_id_foreign ON sales (user_id)');
        DB::statement('CREATE INDEX sales_cash_register_session_id_foreign ON sales (cash_register_session_id)');

        DB::statement('PRAGMA foreign_keys=ON');
    }
};
