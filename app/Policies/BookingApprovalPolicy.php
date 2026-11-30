<?php

namespace App\Policies;

use App\Models\BookingApproval;
use App\Models\User;

class BookingApprovalPolicy
{
    public function process(User $user, BookingApproval $approval): bool
    {
        return $user->isApprover()
            && (int) $approval->approver_id === (int) $user->id
            && $approval->status === 'pending'
            && $approval->booking->status === 'pending';
    }
}
