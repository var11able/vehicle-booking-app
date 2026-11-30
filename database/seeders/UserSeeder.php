<?php

namespace Database\Seeders;

use App\Models\Location;
use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $pusat = Location::where('type', 'head_office')->first();
        $cabang = Location::where('type', 'branch')->first();
        $tambang = Location::where('type', 'mine')->first();

        $users = [
            ['John Doe', 'admin@nikel.test', 'admin', 'Admin Pool Pusat', $pusat],
            ['Jane Doe', 'admin.cabang@nikel.test', 'admin', 'Admin Pool Cabang', $cabang],
            ['Richard Roe', 'spv.tambang@nikel.test', 'approver', 'Supervisor Tambang', $tambang],
            ['Jane Roe', 'spv.pusat@nikel.test', 'approver', 'Supervisor Pusat', $pusat],
            ['John Smith', 'manager.ops@nikel.test', 'approver', 'Manager Operasional', $pusat],
            ['Mary Major', 'kepala.pool@nikel.test', 'approver', 'Kepala Pool', $pusat],
        ];

        foreach ($users as [$name, $email, $role, $position, $location]) {
            User::create([
                'name' => $name,
                'email' => $email,
                'password' => 'password',
                'role' => $role,
                'position' => $position,
                'location_id' => $location->id,
                'email_verified_at' => now(),
            ]);
        }
    }
}