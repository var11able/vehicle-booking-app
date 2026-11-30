import FlashMessage from '@/components/flash-message';
import TextField from '@/components/text-field';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import AppLayout from '@/layouts/app-layout';
import { formatCurrency, formatDate, formatDateTime, formatNumber } from '@/lib/format';
import { bookingStatusLabels, ownershipLabels, statusVariant, vehicleStatusLabels, vehicleTypeLabels } from '@/lib/labels';
import { type Booking, type BreadcrumbItem, type FuelLog, type Vehicle, type VehicleService } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import { type FormEventHandler, type ReactNode, useState } from 'react';

type Stats = {
    trips: number;
    total_km: number;
    total_liters: number;
    fuel_cost: number;
    km_per_liter: number | null;
    service_cost: number;
    next_service: VehicleService | null;
};

type Props = {
    vehicle: Vehicle;
    stats: Stats;
    usages: Booking[];
    fuelLogs: FuelLog[];
    services: VehicleService[];
};

const cell = 'px-3 py-2';
const today = () => new Date().toLocaleDateString('en-CA');
const isOverdue = (service: VehicleService) => service.status === 'scheduled' && service.scheduled_at.slice(0, 10) < today();

function Stat({ title, value, hint }: { title: string; value: ReactNode; hint?: ReactNode }) {
    return (
        <Card>
            <CardHeader className="pb-2">
                <CardDescription>{title}</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="text-xl font-semibold tabular-nums">{value}</div>
                {hint && <p className="text-muted-foreground mt-1 text-xs">{hint}</p>}
            </CardContent>
        </Card>
    );
}

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
    return (
        <section className="flex min-w-0 flex-col gap-4 rounded-xl border p-4 sm:p-6">
            <div>
                <h2 className="font-medium">{title}</h2>
                {description && <p className="text-muted-foreground text-sm">{description}</p>}
            </div>
            {children}
        </section>
    );
}

function EmptyRow({ colSpan, text }: { colSpan: number; text: string }) {
    return (
        <tr>
            <td colSpan={colSpan} className="text-muted-foreground px-3 py-6 text-center">
                {text}
            </td>
        </tr>
    );
}

function FuelForm({ vehicleId }: { vehicleId: number }) {
    const { data, setData, post, processing, errors, reset } = useForm({ filled_at: today(), liters: '', cost: '', odometer: '', note: '' });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('fuel-logs.store', vehicleId), { preserveScroll: true, onSuccess: () => reset('liters', 'cost', 'odometer', 'note') });
    };

    return (
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
            <TextField id="filled_at" type="date" label="Tanggal Isi" value={data.filled_at} onChange={(e) => setData('filled_at', e.target.value)} error={errors.filled_at} />
            <TextField id="liters" type="number" step="0.01" min={0} label="Liter" value={data.liters} onChange={(e) => setData('liters', e.target.value)} error={errors.liters} />
            <TextField id="cost" type="number" min={0} label="Biaya (Rp, opsional)" value={data.cost} onChange={(e) => setData('cost', e.target.value)} error={errors.cost} />
            <TextField id="odometer" type="number" min={0} label="Odometer (km, opsional)" value={data.odometer} onChange={(e) => setData('odometer', e.target.value)} error={errors.odometer} />
            <div className="sm:col-span-2">
                <TextField id="note" label="Catatan (opsional)" value={data.note} onChange={(e) => setData('note', e.target.value)} error={errors.note} />
            </div>
            <Button type="submit" disabled={processing} className="sm:col-span-2">
                Tambah Catatan BBM
            </Button>
        </form>
    );
}

function ServiceForm({ vehicleId }: { vehicleId: number }) {
    const { data, setData, post, processing, errors, reset } = useForm({ scheduled_at: today(), description: '' });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('services.store', vehicleId), { preserveScroll: true, onSuccess: () => reset('description') });
    };

    return (
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-[180px_1fr_auto] sm:items-start">
            <TextField id="scheduled_at" type="date" label="Tanggal Jadwal" value={data.scheduled_at} onChange={(e) => setData('scheduled_at', e.target.value)} error={errors.scheduled_at} />
            <TextField
                id="description"
                label="Jenis Service"
                placeholder="Contoh: Servis berkala 10.000 km"
                value={data.description}
                onChange={(e) => setData('description', e.target.value)}
                error={errors.description}
            />
            <Button type="submit" disabled={processing} className="sm:mt-[22px]">
                Jadwalkan
            </Button>
        </form>
    );
}

function CompleteServiceDialog({ service, onClose }: { service: VehicleService | null; onClose: () => void }) {
    const { data, setData, post, processing, errors, reset } = useForm({ completed_at: today(), cost: '', odometer: '' });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (!service) {
            return;
        }
        post(route('services.complete', service.id), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onClose();
            },
        });
    };

    return (
        <Dialog open={service !== null} onOpenChange={(open) => !open && onClose()}>
            <DialogContent>
                <form onSubmit={submit} className="flex flex-col gap-4">
                    <DialogHeader>
                        <DialogTitle>Tandai Service Selesai</DialogTitle>
                        <DialogDescription>{service?.description}</DialogDescription>
                    </DialogHeader>
                    <TextField id="completed_at" type="date" label="Tanggal Selesai" value={data.completed_at} onChange={(e) => setData('completed_at', e.target.value)} error={errors.completed_at} />
                    <TextField id="service_cost" type="number" min={0} label="Biaya (Rp, opsional)" value={data.cost} onChange={(e) => setData('cost', e.target.value)} error={errors.cost} />
                    <TextField id="service_odometer" type="number" min={0} label="Odometer (km, opsional)" value={data.odometer} onChange={(e) => setData('odometer', e.target.value)} error={errors.odometer} />
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>
                            Batal
                        </Button>
                        <Button type="submit" disabled={processing}>
                            Simpan
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export default function VehicleShow({ vehicle, stats, usages, fuelLogs, services }: Props) {
    const [completing, setCompleting] = useState<VehicleService | null>(null);
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Kendaraan', href: '/vehicles' },
        { title: vehicle.plate_number, href: `/vehicles/${vehicle.id}` },
    ];
    const next = stats.next_service;

    const remove = (url: string, message: string) => {
        if (confirm(message)) {
            router.delete(url, { preserveScroll: true });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={vehicle.plate_number} />
            <div className="flex flex-col gap-4 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-xl font-semibold">{vehicle.plate_number}</h1>
                            <Badge variant={vehicle.status === 'available' ? 'default' : 'secondary'}>{vehicleStatusLabels[vehicle.status]}</Badge>
                        </div>
                        <p className="text-muted-foreground text-sm">
                            {[vehicle.brand, vehicle.model].filter(Boolean).join(' ')} · {vehicleTypeLabels[vehicle.type]} · {ownershipLabels[vehicle.ownership]}
                            {vehicle.rental_company && ` (${vehicle.rental_company.name})`} · {vehicle.location?.name}
                        </p>
                    </div>
                    <Button variant="outline" asChild>
                        <Link href={route('vehicles.edit', vehicle.id)}>
                            <Pencil /> Ubah
                        </Link>
                    </Button>
                </div>

                <FlashMessage />

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    <Stat title="Pemakaian Selesai" value={`${stats.trips} kali`} hint={`${formatNumber(stats.total_km, 0)} km ditempuh`} />
                    <Stat title="Total BBM" value={`${formatNumber(stats.total_liters)} L`} hint={formatCurrency(stats.fuel_cost)} />
                    <Stat title="Konsumsi Rata-rata" value={stats.km_per_liter ? `${formatNumber(stats.km_per_liter)} km/L` : '-'} hint="Perkiraan dari total jarak dan BBM" />
                    <Stat title="Biaya Service" value={formatCurrency(stats.service_cost)} hint="Service yang sudah selesai" />
                    <Stat
                        title="Service Berikutnya"
                        value={next ? formatDate(next.scheduled_at) : '-'}
                        hint={next ? <span className={isOverdue(next) ? 'text-destructive font-medium' : undefined}>{isOverdue(next) ? 'Terlambat · ' : ''}{next.description}</span> : 'Belum dijadwalkan'}
                    />
                </div>

                <Section title="Jadwal Service" description="Jadwalkan service dan tandai selesai beserta biaya dan odometer.">
                    <ServiceForm vehicleId={vehicle.id} />
                    <div className="overflow-x-auto rounded-lg border">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 text-left">
                                <tr>
                                    <th className={cell}>Jadwal</th>
                                    <th className={cell}>Jenis Service</th>
                                    <th className={cell}>Status</th>
                                    <th className={cell}>Selesai</th>
                                    <th className={`${cell} text-right`}>Biaya</th>
                                    <th className={`${cell} text-right`}>Odometer</th>
                                    <th className={`${cell} text-right`}>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {services.map((service) => (
                                    <tr key={service.id} className="border-t">
                                        <td className={`${cell} whitespace-nowrap`}>{formatDate(service.scheduled_at)}</td>
                                        <td className={`${cell} min-w-44`}>{service.description}</td>
                                        <td className={cell}>
                                            {service.status === 'done' ? (
                                                <Badge variant="outline">Selesai</Badge>
                                            ) : isOverdue(service) ? (
                                                <Badge variant="destructive">Terlambat</Badge>
                                            ) : (
                                                <Badge variant="secondary">Terjadwal</Badge>
                                            )}
                                        </td>
                                        <td className={`${cell} whitespace-nowrap`}>{formatDate(service.completed_at)}</td>
                                        <td className={`${cell} text-right whitespace-nowrap`}>{formatCurrency(service.cost)}</td>
                                        <td className={`${cell} text-right whitespace-nowrap`}>{service.odometer !== null ? `${formatNumber(service.odometer, 0)} km` : '-'}</td>
                                        <td className={cell}>
                                            <div className="flex justify-end gap-2">
                                                {service.status === 'scheduled' && (
                                                    <Button size="sm" variant="outline" onClick={() => setCompleting(service)}>
                                                        Selesai
                                                    </Button>
                                                )}
                                                <Button
                                                    size="icon"
                                                    variant="outline"
                                                    aria-label="Hapus"
                                                    onClick={() => remove(route('services.destroy', service.id), 'Hapus jadwal service ini?')}
                                                >
                                                    <Trash2 />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {services.length === 0 && <EmptyRow colSpan={7} text="Belum ada jadwal service." />}
                            </tbody>
                        </table>
                    </div>
                </Section>

                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                    <Section title="Konsumsi BBM" description="10 catatan pengisian BBM terakhir.">
                        <FuelForm vehicleId={vehicle.id} />
                        <div className="overflow-x-auto rounded-lg border">
                            <table className="w-full text-sm">
                                <thead className="bg-muted/50 text-left">
                                    <tr>
                                        <th className={cell}>Tanggal</th>
                                        <th className={`${cell} text-right`}>Liter</th>
                                        <th className={`${cell} text-right`}>Biaya</th>
                                        <th className={cell}>Keterangan</th>
                                        <th className={`${cell} text-right`}>Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {fuelLogs.map((log) => (
                                        <tr key={log.id} className="border-t">
                                            <td className={`${cell} whitespace-nowrap`}>{formatDate(log.filled_at)}</td>
                                            <td className={`${cell} text-right whitespace-nowrap`}>{formatNumber(log.liters)}</td>
                                            <td className={`${cell} text-right whitespace-nowrap`}>{formatCurrency(log.cost)}</td>
                                            <td className={`${cell} min-w-44`}>
                                                {log.booking ? (
                                                    <Link href={route('bookings.show', log.booking.id)} className="whitespace-nowrap underline underline-offset-4">
                                                        {log.booking.code}
                                                    </Link>
                                                ) : (
                                                    (log.note ?? '-')
                                                )}
                                                {log.odometer !== null && <span className="text-muted-foreground block text-xs">{formatNumber(log.odometer, 0)} km</span>}
                                            </td>
                                            <td className={cell}>
                                                <div className="flex justify-end">
                                                    <Button
                                                        size="icon"
                                                        variant="outline"
                                                        aria-label="Hapus"
                                                        onClick={() => remove(route('fuel-logs.destroy', log.id), 'Hapus catatan BBM ini?')}
                                                    >
                                                        <Trash2 />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {fuelLogs.length === 0 && <EmptyRow colSpan={5} text="Belum ada catatan BBM." />}
                                </tbody>
                            </table>
                        </div>
                    </Section>

                    <Section title="Riwayat Pemakaian" description="10 pemesanan disetujui atau selesai terakhir.">
                        <div className="overflow-x-auto rounded-lg border">
                            <table className="w-full text-sm">
                                <thead className="bg-muted/50 text-left">
                                    <tr>
                                        <th className={cell}>Kode</th>
                                        <th className={cell}>Waktu Pakai</th>
                                        <th className={cell}>Driver</th>
                                        <th className={cell}>Tujuan</th>
                                        <th className={`${cell} text-right`}>Jarak</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {usages.map((booking) => (
                                        <tr key={booking.id} className="border-t">
                                            <td className={`${cell} whitespace-nowrap`}>
                                                <Link href={route('bookings.show', booking.id)} className="font-medium underline underline-offset-4">
                                                    {booking.code}
                                                </Link>
                                                <Badge variant={statusVariant(booking.status)} className="mt-1 block w-fit">
                                                    {bookingStatusLabels[booking.status]}
                                                </Badge>
                                            </td>
                                            <td className={`${cell} whitespace-nowrap`}>{formatDateTime(booking.start_at)}</td>
                                            <td className={`${cell} whitespace-nowrap`}>{booking.driver?.name}</td>
                                            <td className={cell}>{booking.destination}</td>
                                            <td className={`${cell} text-right whitespace-nowrap`}>
                                                {booking.start_km !== null && booking.end_km !== null ? `${booking.end_km - booking.start_km} km` : '-'}
                                            </td>
                                        </tr>
                                    ))}
                                    {usages.length === 0 && <EmptyRow colSpan={5} text="Belum ada riwayat pemakaian." />}
                                </tbody>
                            </table>
                        </div>
                    </Section>
                </div>
            </div>

            <CompleteServiceDialog service={completing} onClose={() => setCompleting(null)} />
        </AppLayout>
    );
}
