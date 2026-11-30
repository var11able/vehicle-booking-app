<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class VehicleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->isAdmin();
    }

    public function rules(): array
    {
        return [
            'location_id' => ['required', 'exists:locations,id'],
            'rental_company_id' => ['nullable', 'required_if:ownership,rented', 'exists:rental_companies,id'],
            'plate_number' => ['required', 'string', 'max:20', Rule::unique('vehicles')->ignore($this->route('vehicle'))],
            'brand' => ['nullable', 'string', 'max:50'],
            'model' => ['nullable', 'string', 'max:50'],
            'type' => ['required', Rule::in(['passenger', 'cargo'])],
            'ownership' => ['required', Rule::in(['owned', 'rented'])],
            'fuel_type' => ['nullable', 'string', 'max:20'],
            'status' => ['required', Rule::in(['available', 'in_use', 'maintenance'])],
        ];
    }

    public function attributes(): array
    {
        return [
            'location_id' => 'lokasi',
            'rental_company_id' => 'perusahaan rental',
            'plate_number' => 'nomor polisi',
            'type' => 'jenis',
            'ownership' => 'kepemilikan',
        ];
    }
}