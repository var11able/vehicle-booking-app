<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ApprovalDecisionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->isApprover();
    }

    public function rules(): array
    {
        return [
            'note' => [$this->routeIs('approvals.reject') ? 'required' : 'nullable', 'string', 'max:500'],
        ];
    }

    public function messages(): array
    {
        return [
            'note.required' => 'Catatan wajib diisi saat menolak pemesanan.',
        ];
    }

    public function attributes(): array
    {
        return ['note' => 'catatan'];
    }
}
