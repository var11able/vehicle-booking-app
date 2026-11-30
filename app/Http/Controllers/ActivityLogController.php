<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Driver;
use App\Models\FuelLog;
use App\Models\Vehicle;
use App\Models\VehicleService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Activitylog\Models\Activity;

class ActivityLogController extends Controller
{
    private const LOG_NAMES = ['auth', 'booking', 'approval', 'master', 'report'];

    public function index(Request $request): Response
    {
        $validated = $request->validate([
            'log' => ['nullable', Rule::in(self::LOG_NAMES)],
            'search' => ['nullable', 'string', 'max:100'],
        ]);
        $log = $validated['log'] ?? null;
        $search = $validated['search'] ?? null;

        $logs = Activity::with(['causer:id,name,role', 'subject'])
            ->when($log, fn ($q) => $q->where('log_name', $log))
            ->when($search, fn ($q) => $q->where(fn ($q) => $q
                ->where('description', 'like', "%{$search}%")
                ->orWhere('properties', 'like', "%{$search}%")
                ->orWhereHasMorph('causer', '*', fn ($q) => $q->where('name', 'like', "%{$search}%"))))
            ->latest('id')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Activity $activity) => [
                'id' => $activity->id,
                'log_name' => $activity->log_name,
                'event' => $activity->event,
                'description' => $activity->description,
                'causer' => $activity->causer?->name,
                'subject' => $this->subjectLabel($activity->subject) ?? $this->deletedSubjectLabel($activity),
                'booking_id' => $activity->subject instanceof Booking ? $activity->subject->id : null,
                'properties' => $activity->properties,
                'created_at' => $activity->created_at,
            ]);

        return Inertia::render('activity-logs/index', [
            'logs' => $logs,
            'filters' => ['log' => $log, 'search' => $search],
        ]);
    }

    private function deletedSubjectLabel(Activity $activity): ?string
    {
        $label = match ($activity->subject_type) {
            Booking::class => 'Pemesanan',
            Vehicle::class => 'Kendaraan',
            Driver::class => 'Driver',
            FuelLog::class => 'BBM',
            VehicleService::class => 'Service',
            default => null,
        };

        return $label ? "{$label} #{$activity->subject_id} (dihapus)" : null;
    }

    private function subjectLabel(?Model $subject): ?string
    {
        return match (true) {
            $subject instanceof Booking => $subject->code,
            $subject instanceof Vehicle => "Kendaraan {$subject->plate_number}",
            $subject instanceof Driver => "Driver {$subject->name}",
            $subject instanceof FuelLog => 'BBM '.($subject->vehicle?->plate_number ?? "#{$subject->vehicle_id}"),
            $subject instanceof VehicleService => 'Service '.($subject->vehicle?->plate_number ?? "#{$subject->vehicle_id}"),
            default => null,
        };
    }
}
