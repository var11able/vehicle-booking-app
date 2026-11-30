<?php

namespace App\Http\Controllers;

use App\Http\Requests\FuelLogRequest;
use App\Models\FuelLog;
use App\Models\Vehicle;
use Illuminate\Http\RedirectResponse;

class FuelLogController extends Controller
{
    public function store(FuelLogRequest $request, Vehicle $vehicle): RedirectResponse
    {
        $vehicle->fuelLogs()->create($request->validated());

        return back()->with('success', 'Catatan BBM berhasil ditambahkan.');
    }

    public function destroy(FuelLog $fuelLog): RedirectResponse
    {
        $fuelLog->delete();

        return back()->with('success', 'Catatan BBM dihapus.');
    }
}
