<?php

namespace App\Http\Controllers;

use App\Http\Requests\VehicleRequest;
use App\Models\Location;
use App\Models\RentalCompany;
use App\Models\Vehicle;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class VehicleController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('vehicles/index', [
            'vehicles' => Vehicle::with(['location:id,name', 'rentalCompany:id,name'])
                ->orderBy('plate_number')
                ->paginate(10),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('vehicles/form', [
            'vehicle' => null,
            ...$this->options(),
        ]);
    }

    public function store(VehicleRequest $request): RedirectResponse
    {
        Vehicle::create($this->payload($request));

        return to_route('vehicles.index')->with('success', 'Kendaraan berhasil ditambahkan.');
    }

    public function edit(Vehicle $vehicle): Response
    {
        return Inertia::render('vehicles/form', [
            'vehicle' => $vehicle,
            ...$this->options(),
        ]);
    }

    public function update(VehicleRequest $request, Vehicle $vehicle): RedirectResponse
    {
        $vehicle->update($this->payload($request));

        return to_route('vehicles.index')->with('success', 'Kendaraan berhasil diperbarui.');
    }

    public function destroy(Vehicle $vehicle): RedirectResponse
    {
        if ($vehicle->bookings()->exists()) {
            return back()->with('error', 'Kendaraan tidak bisa dihapus karena sudah memiliki riwayat pemesanan.');
        }

        $vehicle->delete();

        return back()->with('success', 'Kendaraan berhasil dihapus.');
    }

    private function payload(VehicleRequest $request): array
    {
        $data = $request->validated();

        if ($data['ownership'] === 'owned') {
            $data['rental_company_id'] = null;
        }

        return $data;
    }

    private function options(): array
    {
        return [
            'locations' => Location::orderBy('name')->get()
                ->map(fn (Location $l) => ['value' => (string) $l->id, 'label' => $l->name]),
            'rentalCompanies' => RentalCompany::orderBy('name')->get()
                ->map(fn (RentalCompany $r) => ['value' => (string) $r->id, 'label' => $r->name]),
        ];
    }
}