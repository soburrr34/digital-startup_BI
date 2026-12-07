<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('movies', function (Blueprint $table) {
            if (!Schema::hasColumn('movies', 'user_id')) {
                $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete()->after('id');
            }
            if (!Schema::hasColumn('movies', 'creator_name')) {
                $table->string('creator_name', 120)->nullable()->after('user_id');
            }
            if (!Schema::hasColumn('movies', 'status')) {
                $table->string('status', 30)->default('published')->index()->after('category');
            }
            if (!Schema::hasColumn('movies', 'payment_status')) {
                $table->string('payment_status', 30)->default('unpaid')->after('status');
            }
            if (!Schema::hasColumn('movies', 'payment_method')) {
                $table->string('payment_method', 60)->nullable()->after('payment_status');
            }
            if (!Schema::hasColumn('movies', 'payment_amount')) {
                $table->unsignedInteger('payment_amount')->default(50000)->after('payment_method');
            }
            if (!Schema::hasColumn('movies', 'payment_proof')) {
                $table->string('payment_proof', 255)->nullable()->after('payment_amount');
            }
            if (!Schema::hasColumn('movies', 'payment_date')) {
                $table->timestamp('payment_date')->nullable()->after('payment_proof');
            }
            if (!Schema::hasColumn('movies', 'rejection_reason')) {
                $table->text('rejection_reason')->nullable()->after('payment_date');
            }
            if (!Schema::hasColumn('movies', 'trailer_url')) {
                $table->string('trailer_url', 2048)->nullable()->after('rejection_reason');
            }
        });

        if (!Schema::hasColumn('users', 'bio')) {
            Schema::table('users', function (Blueprint $table) {
                $table->text('bio')->nullable()->after('role');
            });
        }
    }

    public function down(): void
    {
        Schema::table('movies', function (Blueprint $table) {
            $columns = [
                'user_id',
                'creator_name',
                'status',
                'payment_status',
                'payment_method',
                'payment_amount',
                'payment_proof',
                'payment_date',
                'rejection_reason',
            ];
            foreach ($columns as $column) {
                if (Schema::hasColumn('movies', $column)) {
                    $table->dropColumn($column);
                }
            }
        });

        if (Schema::hasColumn('users', 'bio')) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropColumn('bio');
            });
        }
    }
};
