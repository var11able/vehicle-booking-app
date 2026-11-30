import Pagination from '@/components/pagination';
import SelectField from '@/components/select-field';
import TextField from '@/components/text-field';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { formatDateTime } from '@/lib/format';
import { approvalStatusLabels, bookingStatusLabels, statusVariant, toOptions } from '@/lib/labels';
import { type Booking, type BreadcrumbItem, type Paginated } from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Download, Eye } from 'lucide-react';
import { type FormEventHandler } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Laporan', href: '/reports' }];
const cell = 'px-4 py-3';
const statusOptions = [{ value: 'all', label: 'Semua status' }, ...toOptions(bookingStatusLabels)];

type Filters = {
    start_date: string;
    end_date: string;
    status: string | null;
};

type Props = {
    bookings: Paginated<Booking>;
    summary: { total: number; by_status: Record<string, number> };
    filters: Filters;
};

type FilterForm = {
    start_date: string;
    end_date: string;
    status: string;
};

const toQuery = (data: FilterForm) => ({
    start_date: data.start_date,
    end_date: data.end_date,
    ...(data.status !== 'all' ? { status: data.status } : {}),
});

export default function ReportIndex({ bookings, summary, filters }: Props) {
    const { errors } = usePage().props;
    const { data, setData } = useForm<FilterForm>({
        start_date: filters.start_date,
        end_date: filters.end_date,
        status: filters.status ?? 'all',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        router.get(route('reports.index'), toQuery(data), { preserveState: true, preserveScroll: true });
    };

    const applied: FilterForm = {
        start_date: filters.start_date,
        end_date: filters.end_date,
        status: filters.status ?? 'all',
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Laporan" />
            <div className="flex flex-col gap-4 p-4">
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-semibold">Laporan Pemesanan</h1>
                        <p className="text-muted-foreground text-sm">
                            Periode {filters.start_date} s/d {filters.end_date} berdasarkan tanggal pemakaian
                        </p>
                    </div>
                    <Button asChild>
                        <a href={route('reports.export', toQuery(applied))}>
                            <Download />
                            Export Excel
                        </a>
                    </Button>
                </div>

                <form onSubmit={submit} className="grid gap-4 rounded-xl border p-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
                    <TextField
                        id="start_date"
                        type="date"
                        label="Tanggal Awal"
                        value={data.start_date}
                        onChange={(e) => setData('start_date', e.target.value)}
                        error={errors.start_date}
                    />
                    <TextField
                        id="end_date"
                        type="date"
                        label="Tanggal Akhir"
                        value={data.end_date}
                        onChange={(e) => setData('end_date', e.target.value)}
                        error={errors.end_date}
                    />
                    <SelectField id="status" label="Status" value={data.status} onChange={(value) => setData('status', value)} options={statusOptions} />
                    <Button type="submit" variant="secondary">
                        Terapkan Filter
                    </Button>
                </form>

                <div className="flex flex-wrap gap-2 text-sm">
                    <Badge variant="outline">Total {summary.total}</Badge>
                    {Object.entries(bookingStatusLabels).map(([status, label]) => (
                        <Badge key={status} variant={statusVariant(status)}>
                            {label} {summary.by_status[status] ?? 0}
                        </Badge>
                    ))}
                </div>

                <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className={cell}>Kode</th>
                                <th className={cell}>Waktu Pakai</th>
                                <th className={cell}>Pemohon</th>
                                <th className={cell}>Tujuan</th>
                                <th className={cell}>Kendaraan</th>
                                <th className={cell}>Driver</th>
                                <th className={cell}>Persetujuan</th>
                                <th className={cell}>Status</th>
                                <th className={`${cell} text-right`}>Jarak</th>
                                <th className={`${cell} text-right`}>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bookings.data.map((booking) => (
                                <tr key={booking.id} className="border-t align-top">
                                    <td className={`${cell} font-medium whitespace-nowrap`}>{booking.code}</td>
                                    <td className={`${cell} whitespace-nowrap`}>{formatDateTime(booking.start_at)}</td>
                                    <td className={cell}>
                                        {booking.requester_name}
                                        <span className="text-muted-foreground block text-xs">{booking.requester_department}</span>
                                    </td>
                                    <td className={cell}>{booking.destination}</td>
                                    <td className={`${cell} whitespace-nowrap`}>{booking.vehicle?.plate_number}</td>
                                    <td className={`${cell} whitespace-nowrap`}>{booking.driver?.name}</td>
                                    <td className={`${cell} whitespace-nowrap`}>
                                        {booking.approvals?.map((approval) => (
                                            <span key={approval.id} className="block text-xs">
                                                L{approval.level} {approval.approver?.name}:{' '}
                                                <span className="text-muted-foreground">{approvalStatusLabels[approval.status]}</span>
                                            </span>
                                        ))}
                                    </td>
                                    <td className={cell}>
                                        <Badge variant={statusVariant(booking.status)}>{bookingStatusLabels[booking.status]}</Badge>
                                    </td>
                                    <td className={`${cell} text-right whitespace-nowrap`}>
                                        {booking.start_km !== null && booking.end_km !== null ? `${booking.end_km - booking.start_km} km` : '-'}
                                    </td>
                                    <td className={cell}>
                                        <div className="flex justify-end">
                                            <Button variant="outline" size="icon" asChild>
                                                <Link href={route('bookings.show', booking.id)}>
                                                    <Eye />
                                                </Link>
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {bookings.data.length === 0 && (
                                <tr>
                                    <td colSpan={10} className="text-muted-foreground px-4 py-8 text-center">
                                        Tidak ada pemesanan pada periode ini.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <Pagination meta={bookings} />
            </div>
        </AppLayout>
    );
}
