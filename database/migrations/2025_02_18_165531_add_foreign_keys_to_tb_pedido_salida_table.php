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
        Schema::table('tb_pedido_salida', function (Blueprint $table) {
            $table->foreign(['ID_ADMIN'], 'R_SALIDA_ADMIN')->references(['ID_ADMIN'])->on('tb_admin')->onUpdate('cascade')->onDelete('cascade');
            $table->foreign(['ID_MATERIAL'], 'R_SALIDA_MATERIAL')->references(['ID_MATERIAL'])->on('tb_material')->onUpdate('cascade')->onDelete('cascade');
            $table->foreign(['ID_MES'], 'R_SALIDA_MES')->references(['ID_MES'])->on('tb_mes')->onUpdate('cascade')->onDelete('cascade');
            $table->foreign(['ID_USUARIO'], 'R_SALIDA_USUARIO')->references(['ID_USUARIO'])->on('tb_usuario')->onUpdate('cascade')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tb_pedido_salida', function (Blueprint $table) {
            $table->dropForeign('R_SALIDA_ADMIN');
            $table->dropForeign('R_SALIDA_MATERIAL');
            $table->dropForeign('R_SALIDA_MES');
            $table->dropForeign('R_SALIDA_USUARIO');
        });
    }
};
