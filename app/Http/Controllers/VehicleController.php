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

    public function show(Vehicle $vehicle): Response
    {
        $vehicle->load(['location:id,name', 'rentalCompany:id,name']);

        $trips = $vehicle->bookings()->where('status', 'completed')
            ->whereNotNull('start_km')
            ->whereNotNull('end_km')
            ->get(['start_km', 'end_km']);
        $totalKm = $trips->sum(fn ($b) => $b->end_km - $b->start_km);
        $totalLiters = (float) $vehicle->fuelLogs()->sum('liters');

        return Inertia::render('vehicles/show', [
            'vehicle' => $vehicle,
            'stats' => [
                'trips' => $trips->count(),
                'total_km' => $totalKm,
                'total_liters' => $totalLiters,
                'fuel_cost' => (float) $vehicle->fuelLogs()->sum('cost'),
                'km_per_liter' => $totalLiters > 0 ? round($totalKm / $totalLiters, 2) : null,
                'service_cost' => (float) $vehicle->services()->where('status', 'done')->sum('cost'),
                'next_service' => $vehicle->services()->where('status', 'scheduled')->orderBy('scheduled_at')->first(),
            ],
            'usages' => $vehicle->bookings()
                ->with('driver:id,name')
                ->whereIn('status', ['approved', 'completed'])
                ->latest('start_at')
                ->limit(10)
                ->get(['id', 'code', 'driver_id', 'requester_name', 'destination', 'start_at', 'end_at', 'status', 'start_km', 'end_km']),
            'fuelLogs' => $vehicle->fuelLogs()
                ->with('booking:id,code')
                ->latest('filled_at')
                ->latest('id')
                ->limit(10)
                ->get(),
            'services' => $vehicle->services()
                ->orderByRaw("case when status = 'scheduled' then 0 else 1 end")
                ->orderByRaw("case when status = 'scheduled' then scheduled_at end asc")
                ->orderByDesc('completed_at')
                ->limit(15)
                ->get(),
        ]);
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
        if ($vehicle->bookings()->exists() || $vehicle->fuelLogs()->exists() || $vehicle->services()->exists()) {
            return back()->with('error', 'Kendaraan tidak bisa dihapus karena sudah memiliki riwayat pemesanan, BBM, atau service.');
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