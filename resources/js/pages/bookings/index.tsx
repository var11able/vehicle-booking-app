import FlashMessage from '@/components/flash-message';
import Pagination from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { formatDateTime } from '@/lib/format';
import { bookingStatusLabels, statusVariant } from '@/lib/labels';
import { type Booking, type BreadcrumbItem, type Paginated } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { Eye, Plus } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Pemesanan', href: '/bookings' }];
const cell = 'px-4 py-3';
const statusFilters = [{ value: '', label: 'Semua' }, ...Object.entries(bookingStatusLabels).map(([value, label]) => ({ value, label }))];

interface Props {
    bookings: Paginated<Booking>;
    filters: { status: string | null };
}

export default function BookingIndex({ bookings, filters }: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Pemesanan" />
            <div className="flex flex-col gap-4 p-4">
                <div className="flex items-center justify-between gap-2">
                    <h1 className="text-xl font-semibold">Pemesanan Kendaraan</h1>
                    <Button asChild>
                        <Link href={route('bookings.create')}>
                            <Plus /> Buat Pemesanan
                        </Link>
                    </Button>
                </div>

                <FlashMessage />

                <div className="flex flex-wrap gap-2">
                    {statusFilters.map((filter) => (
                        <Button key={filter.value} size="sm" variant={(filters.status ?? '') === filter.value ? 'default' : 'outline'} asChild>
                            <Link href={route('bookings.index', filter.value ? { status: filter.value } : {})} preserveState>
                                {filter.label}
                            </Link>
                        </Button>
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
                                <th className={cell}>Status</th>
                                <th className={`${cell} text-right`}>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bookings.data.map((booking) => (
                                <tr key={booking.id} className="border-t">
                                    <td className={`${cell} font-medium whitespace-nowrap`}>{booking.code}</td>
                                    <td className={`${cell} whitespace-nowrap`}>{formatDateTime(booking.start_at)}</td>
                                    <td className={cell}>
                                        {booking.requester_name}
                                        <span className="text-muted-foreground block text-xs">{booking.requester_department}</span>
                                    </td>
                                    <td className={cell}>{booking.destination}</td>
                                    <td className={`${cell} whitespace-nowrap`}>{booking.vehicle?.plate_number}</td>
                                    <td className={cell}>{booking.driver?.name}</td>
                                    <td className={cell}>
                                        <Badge variant={statusVariant(booking.status)}>{bookingStatusLabels[booking.status]}</Badge>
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
                                    <td colSpan={8} className="text-muted-foreground px-4 py-8 text-center">
                                        Belum ada pemesanan.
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
