<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;

class ReportFilterRequest extends FormRequest
{
    public const STATUSES = ['pending', 'approved', 'rejected', 'completed', 'cancelled'];

    public function authorize(): bool
    {
        return (bool) $this->user()?->isAdmin();
    }

    public function rules(): array
    {
        return [
            'start_date' => ['nullable', 'date_format:Y-m-d'],
            'end_date' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:start_date'],
            'status' => ['nullable', Rule::in(self::STATUSES)],
        ];
    }

    public function messages(): array
    {
        return [
            'end_date.after_or_equal' => 'Tanggal akhir harus sama dengan atau setelah tanggal awal.',
        ];
    }

    public function attributes(): array
    {
        return [
            'start_date' => 'tanggal awal',
            'end_date' => 'tanggal akhir',
        ];
    }

    public function filters(): array
    {
        $start = $this->validated('start_date')
            ? Carbon::createFromFormat('Y-m-d', $this->validated('start_date'))->startOfDay()
            : now()->startOfMonth();
        $end = $this->validated('end_date')
            ? Carbon::createFromFormat('Y-m-d', $this->validated('end_date'))->endOfDay()
            : now()->endOfMonth();

        return [
            'start' => $start,
            'end' => $end,
            'status' => $this->validated('status'),
        ];
    }
}
