<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\BookingApproval;
use App\Models\FuelLog;
use App\Models\User;
use App\Models\Vehicle;
use App\Models\VehicleService;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    private const USED_STATUSES = ['approved', 'completed'];

    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        return $user->isAdmin()
            ? Inertia::render('dashboard', ['role' => 'admin', 'admin' => $this->adminData()])
            : Inertia::render('dashboard', ['role' => 'approver', 'approver' => $this->approverData($user)]);
    }

    private function adminData(): array
    {
        $now = now();
        $statusCounts = Booking::selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status');

        return [
            'stats' => [
                'this_month' => Booking::whereBetween('start_at', [$now->copy()->startOfMonth(), $now->copy()->endOfMonth()])->count(),
                'pending' => (int) ($statusCounts['pending'] ?? 0),
                'approved' => (int) ($statusCounts['approved'] ?? 0) + (int) ($statusCounts['completed'] ?? 0),
                'rejected' => (int) ($statusCounts['rejected'] ?? 0),
                'available_vehicles' => Vehicle::where('status', 'available')->count(),
                'total_vehicles' => Vehicle::count(),
            ],
            'monthly' => $this->monthly($now),
            'topVehicles' => Vehicle::withCount(['bookings' => fn ($q) => $q->whereIn('status', self::USED_STATUSES)])
                ->orderByDesc('bookings_count')
                ->orderBy('plate_number')
                ->limit(10)
                ->get()
                ->map(fn (Vehicle $v) => [
                    'plate' => $v->plate_number,
                    'name' => "{$v->brand} {$v->model}",
                    'total' => $v->bookings_count,
                ]),
            'byType' => Booking::join('vehicles', 'vehicles.id', '=', 'bookings.vehicle_id')
                ->whereIn('bookings.status', self::USED_STATUSES)
                ->selectRaw('vehicles.type as type, count(*) as total')
                ->groupBy('vehicles.type')
                ->get()
                ->map(fn ($row) => ['type' => $row->type, 'total' => (int) $row->total]),
            'fuelMonthly' => $this->fuelMonthly($now),
            'upcomingServices' => VehicleService::with('vehicle:id,plate_number,brand,model')
                ->where('status', 'scheduled')
                ->orderBy('scheduled_at')
                ->limit(5)
                ->get(),
        ];
    }

    private function fuelMonthly(Carbon $now): array
    {
        $start = $now->copy()->subMonths(5)->startOfMonth();
        $end = $now->copy()->endOfMonth();

        $grouped = FuelLog::whereBetween('filled_at', [$start->toDateString(), $end->toDateString()])
            ->get(['filled_at', 'liters', 'cost'])
            ->groupBy(fn (FuelLog $log) => $log->filled_at->format('Y-m'));

        $months = [];
        for ($month = $start->copy(); $month <= $end; $month->addMonth()) {
            $items = $grouped->get($month->format('Y-m'), collect());
            $months[] = [
                'month' => $month->locale('id')->translatedFormat('M Y'),
                'liters' => round((float) $items->sum('liters'), 2),
                'cost' => (float) $items->sum('cost'),
            ];
        }

        return $months;
    }

    private function monthly(Carbon $now): array
    {
        $start = $now->copy()->subMonths(5)->startOfMonth();
        $end = $now->copy()->endOfMonth();

        $grouped = Booking::whereBetween('start_at', [$start, $end])
            ->get(['start_at', 'status'])
            ->groupBy(fn (Booking $b) => $b->start_at->format('Y-m'));

        $months = [];
        for ($month = $start->copy(); $month <= $end; $month->addMonth()) {
            $items = $grouped->get($month->format('Y-m'), collect());
            $months[] = [
                'month' => $month->locale('id')->translatedFormat('M Y'),
                'approved' => $items->whereIn('status', self::USED_STATUSES)->count(),
                'rejected' => $items->where('status', 'rejected')->count(),
                'other' => $items->whereIn('status', ['pending', 'cancelled'])->count(),
            ];
        }

        return $months;
    }

    private function approverData(User $user): array
    {
        $mine = BookingApproval::where('approver_id', $user->id);
        $waiting = (clone $mine)->where('status', 'pending')->whereHas('booking', fn ($q) => $q->where('status', 'pending'));

        return [
            'stats' => [
                'waiting' => (clone $waiting)->count(),
                'approved' => (clone $mine)->where('status', 'approved')->count(),
                'rejected' => (clone $mine)->where('status', 'rejected')->count(),
            ],
            'latest' => (clone $waiting)
                ->with(['booking:id,code,requester_name,requester_department,destination,start_at,vehicle_id', 'booking.vehicle:id,plate_number'])
                ->latest('updated_at')
                ->limit(5)
                ->get(),
        ];
    }
}
