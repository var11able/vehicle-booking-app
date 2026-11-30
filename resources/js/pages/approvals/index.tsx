import FlashMessage from '@/components/flash-message';
import Pagination from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { formatDateTime } from '@/lib/format';
import { type BookingApproval, type BreadcrumbItem, type Paginated } from '@/types';
import { Head, Link } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Persetujuan', href: '/approvals' }];
const cell = 'px-4 py-3';

export default function ApprovalIndex({ approvals }: { approvals: Paginated<BookingApproval> }) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Persetujuan" />
            <div className="flex flex-col gap-4 p-4">
                <div>
                    <h1 className="text-xl font-semibold">Menunggu Persetujuan Anda</h1>
                    <p className="text-muted-foreground text-sm">Pemesanan yang perlu Anda setujui atau tolak.</p>
                </div>

                <FlashMessage />

                <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className={cell}>Kode</th>
                                <th className={cell}>Level</th>
                                <th className={cell}>Waktu Pakai</th>
                                <th className={cell}>Pemohon</th>
                                <th className={cell}>Tujuan</th>
                                <th className={cell}>Kendaraan</th>
                                <th className={`${cell} text-right`}>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {approvals.data.map((approval) => {
                                const booking = approval.booking;

                                return (
                                    <tr key={approval.id} className="border-t">
                                        <td className={`${cell} font-medium whitespace-nowrap`}>{booking?.code}</td>
                                        <td className={cell}>
                                            <Badge variant="secondary">Level {approval.level}</Badge>
                                        </td>
                                        <td className={`${cell} whitespace-nowrap`}>{formatDateTime(booking?.start_at ?? null)}</td>
                                        <td className={cell}>
                                            {booking?.requester_name}
                                            <span className="text-muted-foreground block text-xs">{booking?.requester_department}</span>
                                        </td>
                                        <td className={cell}>{booking?.destination}</td>
                                        <td className={`${cell} whitespace-nowrap`}>{booking?.vehicle?.plate_number}</td>
                                        <td className={cell}>
                                            <div className="flex justify-end">
                                                <Button size="sm" asChild>
                                                    <Link href={route('bookings.show', approval.booking_id)}>Proses</Link>
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            {approvals.data.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="text-muted-foreground px-4 py-8 text-center">
                                        Tidak ada pemesanan yang menunggu persetujuan Anda.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <Pagination meta={approvals} />
            </div>
        </AppLayout>
    );
}
