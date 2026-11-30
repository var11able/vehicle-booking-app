<?php

namespace App\Http\Controllers;

use App\Http\Requests\CompleteBookingRequest;
use App\Http\Requests\StoreBookingRequest;
use App\Models\Booking;
use App\Models\Driver;
use App\Models\Location;
use App\Models\User;
use App\Models\Vehicle;
use App\Services\BookingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    public function __construct(private BookingService $bookings)
    {
    }

    public function index(Request $request): Response
    {
        $status = $request->query('status');

        return Inertia::render('bookings/index', [
            'bookings' => Booking::with(['vehicle:id,plate_number,brand,model', 'driver:id,name'])
                ->when($status, fn ($q) => $q->where('status', $status))
                ->latest('start_at')
                ->paginate(10)
                ->withQueryString(),
            'filters' => ['status' => $status],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('bookings/create', [
            'vehicles' => Vehicle::where('status', '!=', 'maintenance')->orderBy('plate_number')->get()
                ->map(fn (Vehicle $v) => ['value' => (string) $v->id, 'label' => "{$v->plate_number} · {$v->brand} {$v->model}"]),
            'drivers' => Driver::where('status', '!=', 'inactive')->orderBy('name')->get()
                ->map(fn (Driver $d) => ['value' => (string) $d->id, 'label' => $d->name]),
            'approvers' => User::where('role', 'approver')->orderBy('name')->get()
                ->map(fn (User $u) => ['value' => (string) $u->id, 'label' => "{$u->name} · {$u->position}"]),
            'locations' => Location::orderBy('name')->get()
                ->map(fn (Location $l) => ['value' => (string) $l->id, 'label' => $l->name]),
        ]);
    }

    public function store(StoreBookingRequest $request): RedirectResponse
    {
        $booking = $this->bookings->create($request->validated(), $request->user());

        return to_route('bookings.show', $booking)
            ->with('success', "Pemesanan {$booking->code} berhasil dibuat dan menunggu persetujuan.");
    }

    public function show(Request $request, Booking $booking): Response
    {
        Gate::authorize('view', $booking);

        $booking->load([
            'vehicle.rentalCompany:id,name',
            'driver:id,name,phone',
            'originLocation:id,name',
            'admin:id,name',
            'approvals.approver:id,name,position',
            'fuelLogs:id,booking_id,liters,cost',
        ]);

        $user = $request->user();
        $myApproval = $user->isApprover() && $booking->status === 'pending'
            ? $booking->approvals->first(fn ($a) => $a->status === 'pending' && (int) $a->approver_id === (int) $user->id)
            : null;

        return Inertia::render('bookings/show', [
            'booking' => $booking,
            'actions' => [
                'approvalId' => $myApproval?->id,
                'canCancel' => $user->isAdmin() && $booking->status === 'pending',
                'canComplete' => $user->isAdmin() && $booking->status === 'approved',
            ],
        ]);
    }

    public function cancel(Request $request, Booking $booking): RedirectResponse
    {
        $booking = $this->bookings->cancel($booking, $request->user());

        return back()->with('success', "Pemesanan {$booking->code} dibatalkan.");
    }

    public function complete(CompleteBookingRequest $request, Booking $booking): RedirectResponse
    {
        $booking = $this->bookings->complete(
            $booking,
            $request->user(),
            (int) $request->validated('start_km'),
            (int) $request->validated('end_km'),
            $request->filled('fuel_liters') ? (float) $request->validated('fuel_liters') : null,
            $request->filled('fuel_cost') ? (float) $request->validated('fuel_cost') : null,
        );

        return back()->with('success', "Pemesanan {$booking->code} ditandai selesai.");
    }
}
