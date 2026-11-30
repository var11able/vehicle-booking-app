<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CompleteBookingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->isAdmin();
    }

    public function rules(): array
    {
        return [
            'start_km' => ['required', 'integer', 'min:0'],
            'end_km' => ['required', 'integer', 'gte:start_km'],
            'fuel_liters' => ['nullable', 'numeric', 'min:0.1', 'max:1000'],
            'fuel_cost' => ['nullable', 'numeric', 'min:0'],
        ];
    }

    public function messages(): array
    {
        return [
            'end_km.gte' => 'KM akhir tidak boleh lebih kecil dari KM awal.',
        ];
    }

    public function attributes(): array
    {
        return [
            'start_km' => 'KM awal',
            'end_km' => 'KM akhir',
            'fuel_liters' => 'BBM (liter)',
            'fuel_cost' => 'biaya BBM',
        ];
    }
}
