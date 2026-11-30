<?php

namespace App\Services;

use App\Exceptions\BookingActionException;
use App\Models\Booking;
use App\Models\BookingApproval;
use App\Models\User;
use Illuminate\Support\Facades\DB;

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

    public function approve(BookingApproval $approval, User $approver, ?string $note = null): Booking
    {
        return DB::transaction(function () use ($approval, $approver, $note) {
            [$booking, $rows, $current] = $this->lock($approval, $approver);

            $current->update([
                'status' => 'approved',
                'note' => $note,
                'acted_at' => now(),
            ]);

            $next = $rows->first(fn (BookingApproval $row) => $row->level > $current->level);

            if ($next) {
                $next->update(['status' => 'pending']);
                $description = "Disetujui level {$current->level}, diteruskan ke level {$next->level}";
            } else {
                $booking->update(['status' => 'approved']);
                $description = "Disetujui level {$current->level} (final), pemesanan disetujui";
            }

            $this->log($booking, $current, $approver, 'approved', $description);

            return $booking;
        });
    }

    public function reject(BookingApproval $approval, User $approver, string $note): Booking
    {
        return DB::transaction(function () use ($approval, $approver, $note) {
            [$booking, , $current] = $this->lock($approval, $approver);

            $current->update([
                'status' => 'rejected',
                'note' => $note,
                'acted_at' => now(),
            ]);

            $booking->update(['status' => 'rejected']);

            $this->log($booking, $current, $approver, 'rejected', "Ditolak pada level {$current->level}");

            return $booking;
        });
    }

    private function lock(BookingApproval $approval, User $approver): array
    {
        $booking = Booking::lockForUpdate()->findOrFail($approval->booking_id);
        $rows = $booking->approvals()->lockForUpdate()->get();
        $current = $rows->firstWhere('id', $approval->id);

        if (
            $booking->status !== 'pending'
            || $current === null
            || $current->status !== 'pending'
            || (int) $current->approver_id !== (int) $approver->id
        ) {
            throw new BookingActionException('Persetujuan ini sudah diproses atau belum giliran Anda.');
        }

        return [$booking, $rows, $current];
    }

    private function log(Booking $booking, BookingApproval $approval, User $approver, string $event, string $description): void
    {
        activity('approval')
            ->performedOn($booking)
            ->causedBy($approver)
            ->event($event)
            ->withProperties([
                'code' => $booking->code,
                'level' => $approval->level,
                'note' => $approval->note,
                'booking_status' => $booking->status,
            ])
            ->log($description);
    }
}
