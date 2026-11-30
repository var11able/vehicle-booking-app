<?php

namespace App\Http\Controllers;

use App\Exports\BookingsExport;
use App\Http\Requests\ReportFilterRequest;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ReportController extends Controller
{
    public function index(ReportFilterRequest $request): Response
    {
        $filters = $request->filters();
        $query = BookingsExport::baseQuery($filters['start'], $filters['end'], $filters['status']);

        $summary = (clone $query)->reorder()->setEagerLoads([])
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        return Inertia::render('reports/index', [
            'bookings' => $query->paginate(15)->withQueryString(),
            'summary' => [
                'total' => (int) $summary->sum(),
                'by_status' => $summary->map(fn ($total) => (int) $total),
            ],
            'filters' => [
                'start_date' => $filters['start']->toDateString(),
                'end_date' => $filters['end']->toDateString(),
                'status' => $filters['status'],
            ],
        ]);
    }

    public function export(ReportFilterRequest $request): BinaryFileResponse
    {
        $filters = $request->filters();
        $startDate = $filters['start']->toDateString();
        $endDate = $filters['end']->toDateString();
        $fileName = "laporan-pemesanan_{$startDate}_{$endDate}.xlsx";

        activity('report')
            ->causedBy($request->user())
            ->event('exported')
            ->withProperties([
                'start_date' => $startDate,
                'end_date' => $endDate,
                'status' => $filters['status'],
                'file' => $fileName,
            ])
            ->log('Export laporan pemesanan');

        return Excel::download(new BookingsExport($filters['start'], $filters['end'], $filters['status']), $fileName);
    }
}
