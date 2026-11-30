<?php

namespace Database\Seeders;

use App\Models\Booking;
use App\Models\FuelLog;
use App\Models\Vehicle;
use App\Models\VehicleService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Arr;

class FleetSeeder extends Seeder
{
    private const PRICE_PER_LITER = 12500;

    public function run(): void
    {
        activity()->disableLogging();

        $this->seedFuelLogs();
        $this->seedServices();

        activity()->enableLogging();
    }

    private function seedFuelLogs(): void
    {
        Booking::where('status', 'completed')->get()->each(function (Booking $booking) {
            if (random_int(1, 10) > 8) {
                return;
            }

            $liters = max(5, round(($booking->end_km - $booking->start_km) / random_int(7, 11), 2));

            FuelLog::create([
                'vehicle_id' => $booking->vehicle_id,
                'booking_id' => $booking->id,
                'filled_at' => $booking->end_at->toDateString(),
                'liters' => $liters,
                'cost' => round($liters * self::PRICE_PER_LITER, -2),
                'odometer' => $booking->end_km,
                'note' => "Pemakaian {$booking->code}",
            ]);
        });

        Vehicle::all()->each(function (Vehicle $vehicle) {
            foreach (range(1, random_int(1, 2)) as $ignored) {
                $liters = random_int(20, 60);

                FuelLog::create([
                    'vehicle_id' => $vehicle->id,
                    'filled_at' => now()->subDays(random_int(5, 170))->toDateString(),
                    'liters' => $liters,
                    'cost' => $liters * self::PRICE_PER_LITER,
                    'note' => 'Pengisian rutin lorem ipsum',
                ]);
            }
        });
    }

    private function seedServices(): void
    {
        $routine = ['Servis berkala 10.000 km', 'Ganti oli mesin', 'Tune up mesin', 'Ganti ban', 'Cek rem dan kaki-kaki', 'Ganti filter udara'];

        Vehicle::orderBy('id')->get()->each(function (Vehicle $vehicle, int $index) use ($routine) {
            foreach (range(1, random_int(1, 3)) as $ignored) {
                $date = now()->subDays(random_int(10, 175))->toDateString();

                VehicleService::create([
                    'vehicle_id' => $vehicle->id,
                    'scheduled_at' => $date,
                    'description' => Arr::random($routine),
                    'status' => 'done',
                    'completed_at' => $date,
                    'cost' => random_int(5, 35) * 100000,
                    'odometer' => random_int(10000, 90000),
                ]);
            }

            if ($vehicle->status === 'maintenance') {
                VehicleService::create([
                    'vehicle_id' => $vehicle->id,
                    'scheduled_at' => now()->toDateString(),
                    'description' => 'Perbaikan sistem rem',
                    'status' => 'scheduled',
                ]);

                return;
            }

            $offset = match ($index % 4) {
                0 => -random_int(2, 7),
                1, 2 => random_int(1, 30),
                default => null,
            };

            if ($offset !== null) {
                VehicleService::create([
                    'vehicle_id' => $vehicle->id,
                    'scheduled_at' => now()->addDays($offset)->toDateString(),
                    'description' => Arr::random($routine),
                    'status' => 'scheduled',
                ]);
            }
        });
    }
}
