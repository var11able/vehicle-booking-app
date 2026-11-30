<?php

namespace App\Services;

use App\Models\Booking;

class BookingApprovalService
{
    public function initialize(Booking $booking, array $approverIds): void
    {
        foreach (array_values($approverIds) as $index => $approverId) {
            $booking->approvals()->create([
                'approver_id' => $approverId,
                'level' => $index + 1,
                'status' => $index === 0 ? 'pending' : 'waiting',
            ]);
        }
    }
}
