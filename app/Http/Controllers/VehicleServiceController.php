<?php

namespace App\Http\Controllers;

use App\Http\Requests\VehicleServiceRequest;
use App\Models\Vehicle;
use App\Models\VehicleService;
use Illuminate\Http\RedirectResponse;

class VehicleServiceController extends Controller
{
    public function store(VehicleServiceRequest $request, Vehicle $vehicle): RedirectResponse
    {
        $vehicle->services()->create($request->validated() + ['status' => 'scheduled']);

        return back()->with('success', 'Jadwal service berhasil ditambahkan.');
    }

    public function complete(VehicleServiceRequest $request, VehicleService $service): RedirectResponse
    {
        if ($service->status === 'done') {
            return back()->with('error', 'Service ini sudah ditandai selesai.');
        }

        $service->update($request->validated() + ['status' => 'done']);

        return back()->with('success', 'Service ditandai selesai.');
    }

    public function destroy(VehicleService $service): RedirectResponse
    {
        $service->delete();

        return back()->with('success', 'Jadwal service dihapus.');
    }
}
