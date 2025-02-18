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
        Schema::table('tb_material', function (Blueprint $table) {
            $table->foreign(['ID_UBICACION'], 'R_MATERIAL_UBICACION')->references(['ID_UBICACION'])->on('tb_ubicacion')->onUpdate('cascade')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tb_material', function (Blueprint $table) {
            $table->dropForeign('R_MATERIAL_UBICACION');
        });
    }
};
