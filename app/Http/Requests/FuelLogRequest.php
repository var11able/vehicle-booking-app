<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class FuelLogRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->isAdmin();
    }

    public function rules(): array
    {
        return [
            'filled_at' => ['required', 'date_format:Y-m-d', 'before_or_equal:today'],
            'liters' => ['required', 'numeric', 'min:0.1', 'max:1000'],
            'cost' => ['nullable', 'numeric', 'min:0'],
            'odometer' => ['nullable', 'integer', 'min:0'],
            'note' => ['nullable', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'filled_at.before_or_equal' => 'Tanggal isi BBM tidak boleh di masa depan.',
        ];
    }

    public function attributes(): array
    {
        return [
            'filled_at' => 'tanggal isi',
            'liters' => 'jumlah liter',
            'cost' => 'biaya',
            'odometer' => 'odometer',
            'note' => 'catatan',
        ];
    }
}
