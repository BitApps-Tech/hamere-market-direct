<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('customer_feedback', function (Blueprint $table) {
            $table->id();
            $table->string('contact_number', 40);
            $table->date('visit_date');
            $table->text('customer_order')->nullable();

            $table->unsignedTinyInteger('taste');
            $table->unsignedTinyInteger('presentation');
            $table->unsignedTinyInteger('freshness');
            $table->unsignedTinyInteger('portion_size');

            $table->unsignedTinyInteger('staff_friendliness');
            $table->unsignedTinyInteger('service_speed');
            $table->unsignedTinyInteger('order_accuracy');
            $table->unsignedTinyInteger('attentiveness');

            $table->unsignedTinyInteger('cleanliness');
            $table->unsignedTinyInteger('ambiance');
            $table->unsignedTinyInteger('comfort');

            $table->text('additional_comments')->nullable();
            $table->timestamps();

            $table->index('visit_date');
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('customer_feedback');
    }
};
