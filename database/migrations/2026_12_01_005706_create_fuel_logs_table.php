<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fuel_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('vehicle_id')->constrained();
            $table->foreignId('booking_id')->nullable()->constrained()->nullOnDelete();
            $table->date('filled_at');
            $table->decimal('liters', 8, 2);
            $table->decimal('cost', 12, 2)->nullable();
            $table->unsignedInteger('odometer')->nullable();
            $table->string('note')->nullable();
            $table->timestamps();

            $table->index(['vehicle_id', 'filled_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fuel_logs');
    }
};
