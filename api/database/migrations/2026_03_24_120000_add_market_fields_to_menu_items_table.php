<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddMarketFieldsToMenuItemsTable extends Migration
{
    public function up()
    {
        Schema::table('menu_items', function (Blueprint $table) {
            $table->string('name_zh')->nullable()->after('name');
            $table->string('unit')->nullable()->after('price');
            $table->string('stock_status')->default('stock')->after('unit');
        });
    }

    public function down()
    {
        Schema::table('menu_items', function (Blueprint $table) {
            $table->dropColumn(['name_zh', 'unit', 'stock_status']);
        });
    }
}
