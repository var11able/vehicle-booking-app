<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class DriverRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->isAdmin();
    }

    public function rules(): array
    {
        return [
            'location_id' => ['nullable', 'exists:locations,id'],
            'name' => ['required', 'string', 'max:150'],
            'phone' => ['nullable', 'string', 'max:30'],
            'license_number' => ['nullable', 'string', 'max:50'],
            'status' => ['required', Rule::in(['available', 'on_duty', 'inactive'])],
        ];
    }

    public function attributes(): array
    {
        return [
            'location_id' => 'lokasi',
            'name' => 'nama',
            'phone' => 'telepon',
            'license_number' => 'nomor SIM',
        ];
    }
}