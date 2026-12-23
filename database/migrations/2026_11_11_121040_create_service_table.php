<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('services')) {
            if (Schema::hasTable('programs')) {
                Schema::rename('programs', 'services');
            } else {
                Schema::create('services', function (Blueprint $table): void {
                    $table->id();
                    $table->string('name');
                    $table->text('description');
                    $table->unsignedInteger('price');
                    $table->string('unit', 20);
                    $table->boolean('is_active')->default(true);
                    $table->timestamps();
                });
            }
        }

        Schema::table('services', function (Blueprint $table): void {
            if (! Schema::hasColumn('services', 'category')) {
                $table->string('category')->default('Layanan Umum')->after('name');
            }
            if (! Schema::hasColumn('services', 'quantity_type')) {
                $table->string('quantity_type', 20)->default('piece')->after('unit');
            }
            if (! Schema::hasColumn('services', 'estimate')) {
                $table->string('estimate', 50)->default('1-2 hari')->after('quantity_type');
            }
            if (! Schema::hasColumn('services', 'calculatable')) {
                $table->boolean('calculatable')->default(true)->after('estimate');
            }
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
