<?php

namespace App\Policies;

use App\Models\Booking;
use App\Models\User;

class BookingPolicy
{
    public function view(User $user, Booking $booking): bool
    {
        if ($user->isAdmin()) {
            return true;
        }

        return $booking->approvals()
            ->where('approver_id', $user->id)
            ->where('status', '!=', 'waiting')
            ->exists();
    }
}
