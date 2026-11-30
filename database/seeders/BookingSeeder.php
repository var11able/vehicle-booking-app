<?php

namespace Database\Seeders;

use App\Models\Booking;
use App\Models\Driver;
use App\Models\Location;
use App\Models\User;
use App\Models\Vehicle;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Arr;

class BookingSeeder extends Seeder
{
    public function run(): void
    {
        $admins = User::where('role', 'admin')->get();
        $levelOne = User::whereIn('email', ['spv.tambang@nikel.test', 'spv.pusat@nikel.test'])->get();
        $levelTwo = User::whereIn('email', ['manager.ops@nikel.test', 'kepala.pool@nikel.test'])->get();
        $vehicles = Vehicle::where('status', 'available')->get();
        $drivers = Driver::all();
        $locations = Location::all();

        $requesters = ['Pemohon Satu', 'Pemohon Dua', 'Pemohon Tiga', 'Pemohon Empat', 'Pemohon Lima', 'Pemohon Enam'];
        $departments = ['Departemen Lorem', 'Departemen Ipsum', 'Departemen Dolor', 'Departemen Sit', 'Departemen Amet'];
        $purposes = [
            'Lorem ipsum dolor sit amet',
            'Consectetur adipiscing elit',
            'Sed do eiusmod tempor incididunt',
            'Ut labore et dolore magna aliqua',
            'Ut enim ad minim veniam',
            'Quis nostrud exercitation ullamco',
        ];

        $base = now()->subMonths(6)->startOfDay()->setHour(7);

        for ($i = 0; $i < 100; $i++) {
            $startAt = $base->copy()->addHours($i * 46);
            $endAt = $startAt->copy()->addHours(random_int(4, 20));
            $status = $this->pickStatus($startAt);
            $isFinished = $status === 'completed';
            $startKm = random_int(10000, 90000);

            $booking = Booking::create([
                'code' => 'BK-' . $startAt->format('Ym') . '-' . str_pad((string) ($i + 1), 4, '0', STR_PAD_LEFT),
                'admin_id' => $admins->random()->id,
                'vehicle_id' => $vehicles[$i % $vehicles->count()]->id,
                'driver_id' => $drivers[$i % $drivers->count()]->id,
                'origin_location_id' => $locations->random()->id,
                'requester_name' => Arr::random($requesters),
                'requester_department' => Arr::random($departments),
                'purpose' => Arr::random($purposes),
                'destination' => $locations->random()->name,
                'start_at' => $startAt,
                'end_at' => $endAt,
                'status' => $status,
                'start_km' => $isFinished ? $startKm : null,
                'end_km' => $isFinished ? $startKm + random_int(20, 350) : null,
            ]);

            [$first, $second] = $this->approvalStatuses($status);
            $actedAt = $startAt->copy()->subDay();

            $booking->approvals()->createMany([
                [
                    'approver_id' => $levelOne->random()->id,
                    'level' => 1,
                    'status' => $first,
                    'note' => $first === 'rejected' ? 'Lorem ipsum: alasan penolakan level 1' : null,
                    'acted_at' => in_array($first, ['approved', 'rejected']) ? $actedAt : null,
                ],
                [
                    'approver_id' => $levelTwo->random()->id,
                    'level' => 2,
                    'status' => $second,
                    'note' => $second === 'rejected' ? 'Dolor sit amet: alasan penolakan level 2' : null,
                    'acted_at' => in_array($second, ['approved', 'rejected']) ? $actedAt->copy()->addHours(3) : null,
                ],
            ]);
        }
    }

    private function pickStatus(Carbon $startAt): string
    {
        if ($startAt->isFuture()) {
            return Arr::random(['pending', 'pending', 'approved']);
        }

        return Arr::random(['completed', 'completed', 'completed', 'completed', 'approved', 'rejected', 'rejected', 'cancelled']);
    }

    private function approvalStatuses(string $status): array
    {
        return match ($status) {
            'approved', 'completed' => ['approved', 'approved'],
            'rejected' => random_int(0, 1) ? ['rejected', 'waiting'] : ['approved', 'rejected'],
            'pending' => random_int(0, 1) ? ['pending', 'waiting'] : ['approved', 'pending'],
            'cancelled' => ['pending', 'waiting'],
        };
    }
}
