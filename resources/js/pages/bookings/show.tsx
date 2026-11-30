import FlashMessage from '@/components/flash-message';
import { Badge } from '@/components/ui/badge';
import AppLayout from '@/layouts/app-layout';
import { formatDateTime } from '@/lib/format';
import { approvalStatusLabels, bookingStatusLabels, ownershipLabels, statusVariant, vehicleTypeLabels } from '@/lib/labels';
import { type Booking, type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { type ReactNode } from 'react';

function Detail({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div>
            <dt className="text-muted-foreground text-xs">{label}</dt>
            <dd className="mt-1 text-sm">{children}</dd>
        </div>
    );
}

export default function BookingShow({ booking }: { booking: Booking }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Pemesanan', href: '/bookings' },
        { title: booking.code, href: `/bookings/${booking.id}` },
    ];
    const vehicle = booking.vehicle;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={booking.code} />
            <div className="flex flex-col gap-4 p-4">
                <FlashMessage />

                <div className="flex flex-wrap items-center gap-3">
                    <h1 className="text-xl font-semibold">{booking.code}</h1>
                    <Badge variant={statusVariant(booking.status)}>{bookingStatusLabels[booking.status]}</Badge>
                </div>

                <div className="grid gap-4 lg:grid-cols-3">
                    <dl className="grid content-start gap-4 rounded-xl border p-6 sm:grid-cols-2 lg:col-span-2">
                        <Detail label="Pemohon">
                            {booking.requester_name}
                            {booking.requester_department && <span className="text-muted-foreground"> · {booking.requester_department}</span>}
                        </Detail>
                        <Detail label="Dibuat oleh">{booking.admin?.name}</Detail>
                        <Detail label="Waktu Mulai">{formatDateTime(booking.start_at)}</Detail>
                        <Detail label="Waktu Selesai">{formatDateTime(booking.end_at)}</Detail>
                        <Detail label="Asal">{booking.origin_location?.name ?? '-'}</Detail>
                        <Detail label="Tujuan">{booking.destination}</Detail>
                        {vehicle && (
                            <Detail label="Kendaraan">
                                {vehicle.plate_number} · {vehicle.brand} {vehicle.model}
                                <span className="text-muted-foreground block text-xs">
                                    {vehicleTypeLabels[vehicle.type]} · {ownershipLabels[vehicle.ownership]}
                                    {vehicle.rental_company && ` (${vehicle.rental_company.name})`}
                                </span>
                            </Detail>
                        )}
                        <Detail label="Driver">
                            {booking.driver?.name}
                            {booking.driver?.phone && <span className="text-muted-foreground block text-xs">{booking.driver.phone}</span>}
                        </Detail>
                        <div className="sm:col-span-2">
                            <Detail label="Keperluan">{booking.purpose}</Detail>
                        </div>
                        {booking.start_km !== null && booking.end_km !== null && (
                            <Detail label="Jarak Tempuh">
                                {booking.end_km - booking.start_km} km ({booking.start_km} → {booking.end_km})
                            </Detail>
                        )}
                    </dl>

                    <div className="flex flex-col gap-4 rounded-xl border p-6">
                        <h2 className="font-medium">Persetujuan</h2>
                        <ol className="flex flex-col gap-4">
                            {booking.approvals?.map((approval) => (
                                <li key={approval.id} className="flex flex-col gap-1 border-l-2 pl-4">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-sm font-medium">Level {approval.level}</span>
                                        <Badge variant={statusVariant(approval.status)}>{approvalStatusLabels[approval.status]}</Badge>
                                    </div>
                                    <span className="text-sm">{approval.approver?.name}</span>
                                    <span className="text-muted-foreground text-xs">{approval.approver?.position}</span>
                                    {approval.acted_at && <span className="text-muted-foreground text-xs">{formatDateTime(approval.acted_at)}</span>}
                                    {approval.note && <p className="bg-muted mt-1 rounded-md p-2 text-xs">{approval.note}</p>}
                                </li>
                            ))}
                        </ol>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
