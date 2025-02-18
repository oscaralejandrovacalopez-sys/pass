<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('tb_reporte_maximos_min', function (Blueprint $table) {
            $table->integer('ID_REPORTE_MAXIMOS', true);
            $table->integer('ID_ADMIN')->index('r_reporte_admin');
            $table->integer('ID_MES')->index('r_reporte_mes');
            $table->integer('ID_MATERIAL')->index('r_reporte_material');
            $table->string('RAZON', 50);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tb_reporte_maximos_min');
    }
};
