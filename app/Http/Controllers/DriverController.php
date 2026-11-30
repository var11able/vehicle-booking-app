<?php

namespace App\Http\Controllers;

use App\Http\Requests\DriverRequest;
use App\Models\Driver;
use App\Models\Location;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class DriverController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('drivers/index', [
            'drivers' => Driver::with('location:id,name')
                ->orderBy('name')
                ->paginate(10),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('drivers/form', [
            'driver' => null,
            'locations' => $this->locations(),
        ]);
    }

    public function store(DriverRequest $request): RedirectResponse
    {
        Driver::create($request->validated());

        return to_route('drivers.index')->with('success', 'Driver berhasil ditambahkan.');
    }

    public function edit(Driver $driver): Response
    {
        return Inertia::render('drivers/form', [
            'driver' => $driver,
            'locations' => $this->locations(),
        ]);
    }

    public function update(DriverRequest $request, Driver $driver): RedirectResponse
    {
        $driver->update($request->validated());

        return to_route('drivers.index')->with('success', 'Driver berhasil diperbarui.');
    }

    public function destroy(Driver $driver): RedirectResponse
    {
        if ($driver->bookings()->exists()) {
            return back()->with('error', 'Driver tidak bisa dihapus karena sudah memiliki riwayat pemesanan. Ubah statusnya menjadi Nonaktif.');
        }

        $driver->delete();

        return back()->with('success', 'Driver berhasil dihapus.');
    }

    private function locations()
    {
        return Location::orderBy('name')->get()
            ->map(fn (Location $l) => ['value' => (string) $l->id, 'label' => $l->name]);
    }
}