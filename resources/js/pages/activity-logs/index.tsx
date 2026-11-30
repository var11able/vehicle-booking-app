import Pagination from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { formatDateTime } from '@/lib/format';
import { type BreadcrumbItem, type Paginated } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { type FormEventHandler, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Log Aktivitas', href: '/activity-logs' }];
const cell = 'px-4 py-3';

const logLabels: Record<string, string> = {
    auth: 'Autentikasi',
    booking: 'Pemesanan',
    approval: 'Persetujuan',
    master: 'Data Master',
    report: 'Laporan',
};

const fieldLabels: Record<string, string> = {
    code: 'Kode',
    level: 'Level',
    note: 'Catatan',
    booking_status: 'Status pemesanan',
    start_date: 'Dari',
    end_date: 'Sampai',
    status: 'Status',
    file: 'File',
    ip: 'IP',
    email: 'Email',
    distance_km: 'Jarak (km)',
};

type Properties = Record<string, unknown> & {
    attributes?: Record<string, unknown>;
    old?: Record<string, unknown>;
};

type LogItem = {
    id: number;
    log_name: string;
    event: string | null;
    description: string;
    causer: string | null;
    subject: string | null;
    booking_id: number | null;
    properties: Properties | [];
    created_at: string;
};

type Props = {
    logs: Paginated<LogItem>;
    filters: { log: string | null; search: string | null };
};

const show = (value: unknown) => (value === null || value === undefined || value === '' ? '-' : typeof value === 'object' ? JSON.stringify(value) : String(value));

function PropertyList({ properties }: { properties: LogItem['properties'] }) {
    if (Array.isArray(properties)) {
        return <span className="text-muted-foreground">-</span>;
    }

    const { attributes, old, ...rest } = properties;
    const rows: { key: string; value: string }[] = [];

    if (attributes) {
        Object.entries(attributes).forEach(([key, value]) => {
            const before = old && key in old ? `${show(old[key])} → ` : '';
            rows.push({ key, value: `${before}${show(value)}` });
        });
    }

    Object.entries(rest)
        .filter(([key]) => key !== 'user_agent')
        .forEach(([key, value]) => rows.push({ key: fieldLabels[key] ?? key, value: show(value) }));

    if (rows.length === 0) {
        return <span className="text-muted-foreground">-</span>;
    }

    return (
        <dl className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 text-xs">
            {rows.map((row) => (
                <div key={row.key} className="contents">
                    <dt className="text-muted-foreground">{row.key}</dt>
                    <dd className="break-words">{row.value}</dd>
                </div>
            ))}
        </dl>
    );
}

export default function ActivityLogIndex({ logs, filters }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');

    const visit = (params: { log?: string | null; search?: string | null }) => {
        const query = { log: filters.log, search: filters.search, ...params };
        router.get(
            route('activity-logs.index'),
            Object.fromEntries(Object.entries(query).filter(([, value]) => value)),
            { preserveState: true, preserveScroll: true },
        );
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        visit({ search });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Log Aktivitas" />
            <div className="flex flex-col gap-4 p-4">
                <div>
                    <h1 className="text-xl font-semibold">Log Aktivitas</h1>
                    <p className="text-muted-foreground text-sm">Catatan setiap proses di aplikasi: login, pemesanan, persetujuan, data master, dan laporan.</p>
                </div>

                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-wrap gap-2">
                        <Button size="sm" variant={filters.log ? 'outline' : 'default'} onClick={() => visit({ log: null })}>
                            Semua
                        </Button>
                        {Object.entries(logLabels).map(([value, label]) => (
                            <Button key={value} size="sm" variant={filters.log === value ? 'default' : 'outline'} onClick={() => visit({ log: value })}>
                                {label}
                            </Button>
                        ))}
                    </div>
                    <form onSubmit={submit} className="flex gap-2">
                        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari deskripsi, user, kode..." className="lg:w-64" />
                        <Button type="submit" variant="secondary" size="icon" aria-label="Cari">
                            <Search />
                        </Button>
                    </form>
                </div>

                <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className={cell}>Waktu</th>
                                <th className={cell}>Kategori</th>
                                <th className={cell}>Aktivitas</th>
                                <th className={cell}>Pengguna</th>
                                <th className={cell}>Objek</th>
                                <th className={cell}>Detail</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.data.map((log) => (
                                <tr key={log.id} className="border-t align-top">
                                    <td className={`${cell} whitespace-nowrap`}>{formatDateTime(log.created_at)}</td>
                                    <td className={cell}>
                                        <Badge variant="outline">{logLabels[log.log_name] ?? log.log_name}</Badge>
                                    </td>
                                    <td className={cell}>
                                        {log.description}
                                        {log.event && <span className="text-muted-foreground block text-xs">{log.event}</span>}
                                    </td>
                                    <td className={`${cell} whitespace-nowrap`}>{log.causer ?? <span className="text-muted-foreground">Sistem / tamu</span>}</td>
                                    <td className={`${cell} whitespace-nowrap`}>
                                        {log.booking_id ? (
                                            <Link href={route('bookings.show', log.booking_id)} className="underline underline-offset-4">
                                                {log.subject}
                                            </Link>
                                        ) : (
                                            (log.subject ?? '-')
                                        )}
                                    </td>
                                    <td className={`${cell} min-w-56`}>
                                        <PropertyList properties={log.properties} />
                                    </td>
                                </tr>
                            ))}
                            {logs.data.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="text-muted-foreground px-4 py-8 text-center">
                                        Belum ada log aktivitas.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <Pagination meta={logs} />
            </div>
        </AppLayout>
    );
}
