<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreBookingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->isAdmin();
    }

    public function rules(): array
    {
        return [
            'requester_name' => ['required', 'string', 'max:150'],
            'requester_department' => ['nullable', 'string', 'max:100'],
            'origin_location_id' => ['nullable', 'exists:locations,id'],
            'destination' => ['required', 'string', 'max:255'],
            'purpose' => ['required', 'string', 'max:1000'],
            'start_at' => ['required', 'date', 'after:now'],
            'end_at' => ['required', 'date', 'after:start_at'],
            'vehicle_id' => ['required', Rule::exists('vehicles', 'id')->where(fn ($q) => $q->where('status', '!=', 'maintenance'))],
            'driver_id' => ['required', Rule::exists('drivers', 'id')->where(fn ($q) => $q->where('status', '!=', 'inactive'))],
            'approver_l1_id' => ['required', Rule::exists('users', 'id')->where('role', 'approver')],
            'approver_l2_id' => ['required', 'different:approver_l1_id', Rule::exists('users', 'id')->where('role', 'approver')],
        ];
    }

    public function messages(): array
    {
        return [
            'approver_l2_id.different' => 'Approver level 2 harus berbeda dengan approver level 1.',
            'end_at.after' => 'Waktu selesai harus setelah waktu mulai.',
            'start_at.after' => 'Waktu mulai harus di masa depan.',
        ];
    }

    public function attributes(): array
    {
        return [
            'requester_name' => 'nama pemohon',
            'requester_department' => 'bagian',
            'origin_location_id' => 'lokasi asal',
            'destination' => 'tujuan',
            'purpose' => 'keperluan',
            'start_at' => 'waktu mulai',
            'end_at' => 'waktu selesai',
            'vehicle_id' => 'kendaraan',
            'driver_id' => 'driver',
            'approver_l1_id' => 'approver level 1',
            'approver_l2_id' => 'approver level 2',
        ];
    }
}
