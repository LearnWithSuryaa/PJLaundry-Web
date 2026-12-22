<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('services', function (Blueprint $table): void {
            $table->string('category')->default('Layanan Umum')->after('name');
            $table->string('quantity_type', 20)->default('piece')->after('unit');
            $table->string('estimate', 50)->default('1-2 hari')->after('quantity_type');
            $table->boolean('calculatable')->default(true)->after('estimate');
        });
    }

    public function down(): void
    {
        Schema::table('services', function (Blueprint $table): void {
            $table->dropColumn(['category', 'quantity_type', 'estimate', 'calculatable']);
        });

        Schema::rename('services', 'programs');
    }
};
