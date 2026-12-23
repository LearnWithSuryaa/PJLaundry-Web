<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('services', function (Blueprint $table): void {
            if (! Schema::hasColumn('services', 'service_key')) {
                $table->string('service_key', 80)->nullable()->after('id');
                $table->unique('service_key');
            }
            if (! Schema::hasColumn('services', 'features')) {
                $table->json('features')->nullable()->after('description');
            }
        });
    }

    public function down(): void
    {
        Schema::table('services', function (Blueprint $table): void {
            $table->dropUnique(['service_key']);
            $table->dropColumn(['service_key', 'features']);
        });
    }
};
