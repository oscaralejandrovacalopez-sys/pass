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
        Schema::create('tb_valor_men', function (Blueprint $table) {
            $table->integer('ID_VALOR_MEN', true);
            $table->integer('ID_ADMIN')->index('r_valor_admin');
            $table->integer('ID_MATERIAL')->index('r_valor_material');
            $table->integer('ID_MES')->index('r_valor_mes');
            $table->decimal('NUMERO_PIEZAS', 10);
            $table->decimal('VALOR_TOTAL', 10, 3);
            $table->decimal('PIEZAS_T_ENTRADA', 10);
            $table->decimal('PIEZAS_T_SALIDA', 10);
            $table->decimal('VALOR_T_ENTRADA', 10, 3);
            $table->decimal('VALOR_T_SALIDA', 10, 3);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tb_valor_men');
    }
};
