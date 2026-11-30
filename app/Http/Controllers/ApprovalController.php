<?php

namespace App\Http\Controllers;

use App\Http\Requests\ApprovalDecisionRequest;
use App\Models\BookingApproval;
use App\Services\BookingApprovalService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ApprovalController extends Controller
{
    public function __construct(private BookingApprovalService $approvals)
    {
    }

    public function index(Request $request): Response
    {
        return Inertia::render('approvals/index', [
            'approvals' => BookingApproval::with(['booking.vehicle:id,plate_number,brand,model', 'booking.driver:id,name'])
                ->where('approver_id', $request->user()->id)
                ->where('status', 'pending')
                ->whereHas('booking', fn ($q) => $q->where('status', 'pending'))
                ->oldest('updated_at')
                ->paginate(10),
        ]);
    }

    public function history(Request $request): Response
    {
        return Inertia::render('approvals/history', [
            'approvals' => BookingApproval::with(['booking:id,code,requester_name,destination,start_at,status'])
                ->where('approver_id', $request->user()->id)
                ->whereIn('status', ['approved', 'rejected'])
                ->latest('acted_at')
                ->paginate(10),
        ]);
    }

    public function approve(ApprovalDecisionRequest $request, BookingApproval $approval): RedirectResponse
    {
        Gate::authorize('process', $approval);

        $booking = $this->approvals->approve($approval, $request->user(), $request->validated('note'));

        return back()->with('success', "Pemesanan {$booking->code} disetujui.");
    }

    public function reject(ApprovalDecisionRequest $request, BookingApproval $approval): RedirectResponse
    {
        Gate::authorize('process', $approval);

        $booking = $this->approvals->reject($approval, $request->user(), $request->validated('note'));

        return back()->with('success', "Pemesanan {$booking->code} ditolak.");
    }
}
