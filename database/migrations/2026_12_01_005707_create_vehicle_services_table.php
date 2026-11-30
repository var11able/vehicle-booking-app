<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vehicle_services', function (Blueprint $table) {
            $table->id();
            $table->foreignId('vehicle_id')->constrained();
            $table->date('scheduled_at');
            $table->string('description');
            $table->enum('status', ['scheduled', 'done'])->default('scheduled');
            $table->date('completed_at')->nullable();
            $table->decimal('cost', 12, 2)->nullable();
            $table->unsignedInteger('odometer')->nullable();
            $table->timestamps();

            $table->index(['status', 'scheduled_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vehicle_services');
    }
};
