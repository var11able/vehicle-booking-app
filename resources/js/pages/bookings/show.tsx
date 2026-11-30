import FlashMessage from '@/components/flash-message';
import InputError from '@/components/input-error';
import TextField from '@/components/text-field';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { formatCurrency, formatDateTime, formatNumber } from '@/lib/format';
import { approvalStatusLabels, bookingStatusLabels, ownershipLabels, statusVariant, vehicleTypeLabels } from '@/lib/labels';
import { type Booking, type BreadcrumbItem, type SharedData } from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { type FormEventHandler, type ReactNode } from 'react';

interface Actions {
    approvalId: number | null;
    canCancel: boolean;
    canComplete: boolean;
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div>
            <dt className="text-muted-foreground text-xs">{label}</dt>
            <dd className="mt-1 text-sm">{children}</dd>
        </div>
    );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
    return (
        <div className="flex flex-col gap-4 rounded-xl border p-6">
            <h2 className="font-medium">{title}</h2>
            {children}
        </div>
    );
}

function ApprovalDecision({ approvalId }: { approvalId: number }) {
    const { data, setData, post, processing, errors } = useForm({ note: '' });

    const decide = (action: 'approve' | 'reject') => {
        const message = action === 'approve' ? 'Setujui pemesanan ini?' : 'Tolak pemesanan ini?';
        if (confirm(message)) {
            post(route(`approvals.${action}`, approvalId), { preserveScroll: true });
        }
    };

    return (
        <Panel title="Keputusan Anda">
            <div className="grid gap-2">
                <Label htmlFor="note">Catatan</Label>
                <Textarea id="note" value={data.note} placeholder="Wajib diisi jika menolak" onChange={(e) => setData('note', e.target.value)} />
                <InputError message={errors.note} />
            </div>
            <div className="flex gap-2">
                <Button className="flex-1" variant="destructive" disabled={processing} onClick={() => decide('reject')}>
                    Tolak
                </Button>
                <Button className="flex-1" disabled={processing} onClick={() => decide('approve')}>
                    Setujui
                </Button>
            </div>
        </Panel>
    );
}

function CompleteForm({ bookingId }: { bookingId: number }) {
    const { data, setData, post, processing, errors } = useForm({ start_km: '', end_km: '', fuel_liters: '', fuel_cost: '' });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('bookings.complete', bookingId), { preserveScroll: true });
    };

    return (
        <Panel title="Tandai Selesai">
            <form onSubmit={submit} className="flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-4">
                    <TextField
                        id="start_km"
                        type="number"
                        min={0}
                        label="KM Awal"
                        value={data.start_km}
                        onChange={(e) => setData('start_km', e.target.value)}
                        error={errors.start_km}
                    />
                    <TextField
                        id="end_km"
                        type="number"
                        min={0}
                        label="KM Akhir"
                        value={data.end_km}
                        onChange={(e) => setData('end_km', e.target.value)}
                        error={errors.end_km}
                    />
                    <TextField
                        id="fuel_liters"
                        type="number"
                        min={0}
                        step="0.01"
                        label="BBM (liter, opsional)"
                        value={data.fuel_liters}
                        onChange={(e) => setData('fuel_liters', e.target.value)}
                        error={errors.fuel_liters}
                    />
                    <TextField
                        id="fuel_cost"
                        type="number"
                        min={0}
                        label="Biaya BBM (Rp, opsional)"
                        value={data.fuel_cost}
                        onChange={(e) => setData('fuel_cost', e.target.value)}
                        error={errors.fuel_cost}
                    />
                </div>
                <Button type="submit" disabled={processing}>
                    Simpan & Selesaikan
                </Button>
            </form>
        </Panel>
    );
}

function CancelButton({ bookingId }: { bookingId: number }) {
    const cancel = () => {
        if (confirm('Batalkan pemesanan ini?')) {
            router.post(route('bookings.cancel', bookingId), {}, { preserveScroll: true });
        }
    };

    return (
        <Panel title="Batalkan Pemesanan">
            <p className="text-muted-foreground text-sm">Pemesanan yang belum disetujui dapat dibatalkan.</p>
            <Button variant="outline" onClick={cancel}>
                Batalkan
            </Button>
        </Panel>
    );
}

export default function BookingShow({ booking, actions }: { booking: Booking; actions: Actions }) {
    const { auth } = usePage<SharedData>().props;
    const parent = auth.user.role === 'admin' ? { title: 'Pemesanan', href: '/bookings' } : { title: 'Persetujuan', href: '/approvals' };
    const breadcrumbs: BreadcrumbItem[] = [parent, { title: booking.code, href: `/bookings/${booking.id}` }];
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
                        {booking.fuel_logs && booking.fuel_logs.length > 0 && (
                            <Detail label="BBM">
                                {booking.fuel_logs.map((log) => (
                                    <span key={log.id} className="block">
                                        {formatNumber(log.liters)} liter{log.cost !== null && ` · ${formatCurrency(log.cost)}`}
                                    </span>
                                ))}
                            </Detail>
                        )}
                    </dl>

                    <div className="flex flex-col gap-4">
                        <Panel title="Persetujuan">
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
                        </Panel>

                        {actions.approvalId && <ApprovalDecision approvalId={actions.approvalId} />}
                        {actions.canComplete && <CompleteForm bookingId={booking.id} />}
                        {actions.canCancel && <CancelButton bookingId={booking.id} />}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
