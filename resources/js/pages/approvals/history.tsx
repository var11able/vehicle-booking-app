import Pagination from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { formatDateTime } from '@/lib/format';
import { approvalStatusLabels, bookingStatusLabels, statusVariant } from '@/lib/labels';
import { type BookingApproval, type BreadcrumbItem, type Paginated } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { Eye } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Riwayat Persetujuan', href: '/approvals/history' }];
const cell = 'px-4 py-3';

export default function ApprovalHistory({ approvals }: { approvals: Paginated<BookingApproval> }) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Riwayat Persetujuan" />
            <div className="flex flex-col gap-4 p-4">
                <h1 className="text-xl font-semibold">Riwayat Persetujuan</h1>

                <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className={cell}>Kode</th>
                                <th className={cell}>Level</th>
                                <th className={cell}>Keputusan Anda</th>
                                <th className={cell}>Catatan</th>
                                <th className={cell}>Diputuskan</th>
                                <th className={cell}>Status Pemesanan</th>
                                <th className={`${cell} text-right`}>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {approvals.data.map((approval) => (
                                <tr key={approval.id} className="border-t">
                                    <td className={`${cell} font-medium whitespace-nowrap`}>
                                        {approval.booking?.code}
                                        <span className="text-muted-foreground block text-xs font-normal">{approval.booking?.requester_name}</span>
                                    </td>
                                    <td className={cell}>Level {approval.level}</td>
                                    <td className={cell}>
                                        <Badge variant={statusVariant(approval.status)}>{approvalStatusLabels[approval.status]}</Badge>
                                    </td>
                                    <td className={`${cell} max-w-xs`}>{approval.note ?? '-'}</td>
                                    <td className={`${cell} whitespace-nowrap`}>{formatDateTime(approval.acted_at)}</td>
                                    <td className={cell}>
                                        {approval.booking && (
                                            <Badge variant={statusVariant(approval.booking.status)}>{bookingStatusLabels[approval.booking.status]}</Badge>
                                        )}
                                    </td>
                                    <td className={cell}>
                                        <div className="flex justify-end">
                                            <Button variant="outline" size="icon" asChild>
                                                <Link href={route('bookings.show', approval.booking_id)}>
                                                    <Eye />
                                                </Link>
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {approvals.data.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="text-muted-foreground px-4 py-8 text-center">
                                        Belum ada riwayat persetujuan.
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
