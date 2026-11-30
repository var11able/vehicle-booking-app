<?php

namespace Database\Seeders;

use App\Models\Driver;
use App\Models\Location;
use App\Models\Region;
use App\Models\RentalCompany;
use App\Models\Vehicle;
use Illuminate\Database\Seeder;

class MasterDataSeeder extends Seeder
{
    public function run(): void
    {
        $regionA = Region::create(['name' => 'Region Lorem']);
        $regionB = Region::create(['name' => 'Region Ipsum']);

        $locations = collect([
            [$regionA, 'Kantor Pusat Lorem', 'head_office'],
            [$regionB, 'Kantor Cabang Ipsum', 'branch'],
            [$regionA, 'Tambang Dolor', 'mine'],
            [$regionA, 'Tambang Sit Amet', 'mine'],
            [$regionA, 'Tambang Consectetur', 'mine'],
            [$regionA, 'Tambang Adipiscing', 'mine'],
            [$regionB, 'Tambang Elit', 'mine'],
            [$regionB, 'Tambang Sed Do', 'mine'],
        ])->map(fn (array $l) => Location::create([
            'region_id' => $l[0]->id,
            'name' => $l[1],
            'type' => $l[2],
            'address' => 'Jl. Lorem Ipsum No. 123',
        ]));

        $rentals = collect([
            ['PT Lorem Rental', '000-0000-0001'],
            ['CV Ipsum Transport', '000-0000-0002'],
        ])->map(fn (array $r) => RentalCompany::create([
            'name' => $r[0],
            'phone' => $r[1],
            'address' => 'Jl. Dolor Sit Amet No. 45',
        ]));

        $vehicles = [
            ['XX 0001 AA', 'Brand A', 'Pickup 4x4', 'cargo', 'owned'],
            ['XX 0002 AA', 'Brand A', 'Pickup 4x4', 'cargo', 'owned'],
            ['XX 0003 AA', 'Brand B', 'Pickup Double Cab', 'cargo', 'owned'],
            ['XX 0004 AA', 'Brand C', 'Light Truck', 'cargo', 'owned'],
            ['XX 0005 AA', 'Brand D', 'Medium Truck', 'cargo', 'rented'],
            ['XX 0006 AA', 'Brand B', 'Light Truck', 'cargo', 'rented'],
            ['XX 0007 AA', 'Brand A', 'Minibus 15 Seat', 'passenger', 'owned'],
            ['XX 0008 AA', 'Brand A', 'MPV 7 Seat', 'passenger', 'owned'],
            ['XX 0009 AA', 'Brand A', 'SUV 4x4', 'passenger', 'owned'],
            ['XX 0010 AA', 'Brand B', 'SUV 4x4', 'passenger', 'owned'],
            ['XX 0011 AA', 'Brand C', 'Microbus', 'passenger', 'rented'],
            ['XX 0012 AA', 'Brand A', 'Minibus 15 Seat', 'passenger', 'rented'],
            ['XX 0013 AA', 'Brand A', 'MPV 7 Seat', 'passenger', 'rented'],
            ['XX 0014 AA', 'Brand B', 'Pickup Double Cab', 'cargo', 'owned'],
            ['XX 0015 AA', 'Brand A', 'SUV Heavy Duty', 'passenger', 'owned'],
        ];

        foreach ($vehicles as $i => [$plate, $brand, $model, $type, $ownership]) {
            Vehicle::create([
                'location_id' => $locations[$i % $locations->count()]->id,
                'rental_company_id' => $ownership === 'rented' ? $rentals[$i % 2]->id : null,
                'plate_number' => $plate,
                'brand' => $brand,
                'model' => $model,
                'type' => $type,
                'ownership' => $ownership,
                'fuel_type' => 'Solar',
                'status' => $i === 14 ? 'maintenance' : 'available',
            ]);
        }

        $drivers = ['Driver Alpha', 'Driver Bravo', 'Driver Charlie', 'Driver Delta', 'Driver Echo', 'Driver Foxtrot', 'Driver Golf', 'Driver Hotel'];

        foreach ($drivers as $i => $name) {
            Driver::create([
                'location_id' => $locations[$i % $locations->count()]->id,
                'name' => $name,
                'phone' => '000-0000-' . str_pad((string) ($i + 1), 4, '0', STR_PAD_LEFT),
                'license_number' => 'SIM-DUMMY-' . str_pad((string) ($i + 1), 4, '0', STR_PAD_LEFT),
            ]);
        }
    }
}