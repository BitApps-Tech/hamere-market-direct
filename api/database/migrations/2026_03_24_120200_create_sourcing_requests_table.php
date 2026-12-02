<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateSourcingRequestsTable extends Migration
{
    public function up()
    {
        Schema::create('sourcing_requests', function (Blueprint $table) {
            $table->id();
            $table->string('customer_name');
            $table->string('phone');
            $table->string('item_name');
            $table->string('quantity')->nullable();
            $table->string('unit')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('image_id')->nullable()->constrained('media')->nullOnDelete();
            $table->enum('status', ['pending', 'quoted', 'ordered', 'cancelled'])->default('pending');
            $table->foreignId('order_id')->nullable()->constrained('orders')->nullOnDelete();
            $table->timestamps();

            $table->index('status');
            $table->index('phone');
            $table->index('order_id');
        });
    }

    public function down()
    {
        Schema::dropIfExists('sourcing_requests');
    }
}
