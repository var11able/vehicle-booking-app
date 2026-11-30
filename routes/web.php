<?php

use App\Http\Controllers\ActivityLogController;
use App\Http\Controllers\ApprovalController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DriverController;
use App\Http\Controllers\FuelLogController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\VehicleController;
use App\Http\Controllers\VehicleServiceController;
use Illuminate\Support\Facades\Route;

Route::redirect('/', '/dashboard')->name('home');

Route::middleware('auth')->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::middleware('role:admin')->group(function () {
        Route::get('bookings', [BookingController::class, 'index'])->name('bookings.index');
        Route::get('bookings/create', [BookingController::class, 'create'])->name('bookings.create');
        Route::post('bookings', [BookingController::class, 'store'])->name('bookings.store');
        Route::post('bookings/{booking}/cancel', [BookingController::class, 'cancel'])->name('bookings.cancel');
        Route::post('bookings/{booking}/complete', [BookingController::class, 'complete'])->name('bookings.complete');

        Route::resource('vehicles', VehicleController::class);
        Route::post('vehicles/{vehicle}/fuel-logs', [FuelLogController::class, 'store'])->name('fuel-logs.store');
        Route::delete('fuel-logs/{fuelLog}', [FuelLogController::class, 'destroy'])->name('fuel-logs.destroy');
        Route::post('vehicles/{vehicle}/services', [VehicleServiceController::class, 'store'])->name('services.store');
        Route::post('services/{service}/complete', [VehicleServiceController::class, 'complete'])->name('services.complete');
        Route::delete('services/{service}', [VehicleServiceController::class, 'destroy'])->name('services.destroy');
        Route::resource('drivers', DriverController::class)->except('show');

        Route::get('reports', [ReportController::class, 'index'])->name('reports.index');
        Route::get('reports/export', [ReportController::class, 'export'])->name('reports.export');

        Route::get('activity-logs', [ActivityLogController::class, 'index'])->name('activity-logs.index');
    });

    Route::middleware('role:approver')->group(function () {
        Route::get('approvals', [ApprovalController::class, 'index'])->name('approvals.index');
        Route::get('approvals/history', [ApprovalController::class, 'history'])->name('approvals.history');
        Route::post('approvals/{approval}/approve', [ApprovalController::class, 'approve'])->name('approvals.approve');
        Route::post('approvals/{approval}/reject', [ApprovalController::class, 'reject'])->name('approvals.reject');
    });

    Route::get('bookings/{booking}', [BookingController::class, 'show'])->name('bookings.show');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';