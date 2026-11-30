<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class VehicleServiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->isAdmin();
    }

    public function rules(): array
    {
        if ($this->routeIs('services.complete')) {
            return [
                'completed_at' => ['required', 'date_format:Y-m-d', 'before_or_equal:today'],
                'cost' => ['nullable', 'numeric', 'min:0'],
                'odometer' => ['nullable', 'integer', 'min:0'],
            ];
        }

        return [
            'scheduled_at' => ['required', 'date_format:Y-m-d'],
            'description' => ['required', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'completed_at.before_or_equal' => 'Tanggal selesai service tidak boleh di masa depan.',
        ];
    }

    public function attributes(): array
    {
        return [
            'scheduled_at' => 'tanggal jadwal',
            'description' => 'jenis service',
            'completed_at' => 'tanggal selesai',
            'cost' => 'biaya',
            'odometer' => 'odometer',
        ];
    }
}
