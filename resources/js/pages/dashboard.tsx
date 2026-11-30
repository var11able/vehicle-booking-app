import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import AppLayout from '@/layouts/app-layout';
import { formatDate, formatDateTime } from '@/lib/format';
import { vehicleTypeLabels } from '@/lib/labels';
import { type BookingApproval, type BreadcrumbItem, type VehicleService } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { CalendarDays, CarFront, CheckCircle2, Clock, type LucideIcon, XCircle } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from 'recharts';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Dashboard', href: '/dashboard' }];

type AdminData = {
    stats: {
        this_month: number;
        pending: number;
        approved: number;
        rejected: number;
        available_vehicles: number;
        total_vehicles: number;
    };
    monthly: { month: string; approved: number; rejected: number; other: number }[];
    topVehicles: { plate: string; name: string; total: number }[];
    byType: { type: string; total: number }[];
    fuelMonthly: { month: string; liters: number; cost: number }[];
    upcomingServices: VehicleService[];
};

type ApproverData = {
    stats: { waiting: number; approved: number; rejected: number };
    latest: BookingApproval[];
};

type Props = { role: 'admin'; admin: AdminData } | { role: 'approver'; approver: ApproverData };

function StatCard({ title, value, hint, icon: Icon }: { title: string; value: number; hint?: string; icon: LucideIcon }) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardDescription>{title}</CardDescription>
                <Icon className="text-muted-foreground size-4" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-semibold tabular-nums">{value.toLocaleString('id-ID')}</div>
                {hint && <p className="text-muted-foreground mt-1 text-xs">{hint}</p>}
            </CardContent>
        </Card>
    );
}

const monthlyConfig = {
    approved: { label: 'Disetujui / Selesai', color: 'var(--chart-2)' },
    rejected: { label: 'Ditolak', color: 'var(--chart-1)' },
    other: { label: 'Menunggu / Dibatalkan', color: 'var(--chart-4)' },
} satisfies ChartConfig;

const topConfig = {
    total: { label: 'Pemakaian', color: 'var(--chart-2)' },
} satisfies ChartConfig;

const fuelConfig = {
    liters: { label: 'BBM (liter)', color: 'var(--chart-3)' },
} satisfies ChartConfig;

const today = () => new Date().toLocaleDateString('en-CA');

const typeConfig = {
    passenger: { label: vehicleTypeLabels.passenger, color: 'var(--chart-2)' },
    cargo: { label: vehicleTypeLabels.cargo, color: 'var(--chart-4)' },
} satisfies ChartConfig;

function AdminDashboard({ data }: { data: AdminData }) {
    const { stats } = data;
    const typeTotal = data.byType.reduce((sum, row) => sum + row.total, 0);

    return (
        <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <StatCard title="Pemesanan Bulan Ini" value={stats.this_month} icon={CalendarDays} />
                <StatCard title="Menunggu Persetujuan" value={stats.pending} icon={Clock} />
                <StatCard title="Disetujui" value={stats.approved} hint="Termasuk yang sudah selesai" icon={CheckCircle2} />
                <StatCard title="Ditolak" value={stats.rejected} icon={XCircle} />
                <StatCard title="Kendaraan Tersedia" value={stats.available_vehicles} hint={`dari ${stats.total_vehicles} kendaraan`} icon={CarFront} />
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Pemesanan per Bulan</CardTitle>
                    <CardDescription>6 bulan terakhir berdasarkan tanggal pemakaian</CardDescription>
                </CardHeader>
                <CardContent>
                    <ChartContainer config={monthlyConfig} className="h-72 w-full">
                        <BarChart data={data.monthly} accessibilityLayer>
                            <CartesianGrid vertical={false} />
                            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                            <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={32} />
                            <ChartTooltip content={<ChartTooltipContent />} />
                            <ChartLegend content={<ChartLegendContent />} />
                            <Bar dataKey="approved" stackId="a" fill="var(--color-approved)" />
                            <Bar dataKey="rejected" stackId="a" fill="var(--color-rejected)" />
                            <Bar dataKey="other" stackId="a" fill="var(--color-other)" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ChartContainer>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>10 Kendaraan Paling Sering Dipakai</CardTitle>
                        <CardDescription>Jumlah pemesanan yang disetujui atau selesai</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ChartContainer config={topConfig} className="h-80 w-full">
                            <BarChart data={data.topVehicles} layout="vertical" margin={{ left: 8, right: 16 }} accessibilityLayer>
                                <CartesianGrid horizontal={false} />
                                <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} />
                                <YAxis type="category" dataKey="plate" tickLine={false} axisLine={false} width={80} />
                                <ChartTooltip content={<ChartTooltipContent />} />
                                <Bar dataKey="total" fill="var(--color-total)" radius={4} />
                            </BarChart>
                        </ChartContainer>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Komposisi Jenis Kendaraan</CardTitle>
                        <CardDescription>Dari {typeTotal} pemesanan disetujui atau selesai</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ChartContainer config={typeConfig} className="mx-auto h-72 w-full">
                            <PieChart>
                                <ChartTooltip content={<ChartTooltipContent nameKey="type" hideLabel />} />
                                <Pie data={data.byType} dataKey="total" nameKey="type" innerRadius={50} strokeWidth={2}>
                                    {data.byType.map((row) => (
                                        <Cell key={row.type} fill={`var(--color-${row.type})`} />
                                    ))}
                                </Pie>
                                <ChartLegend content={<ChartLegendContent nameKey="type" />} />
                            </PieChart>
                        </ChartContainer>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Konsumsi BBM per Bulan</CardTitle>
                        <CardDescription>Total liter BBM yang tercatat, 6 bulan terakhir</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ChartContainer config={fuelConfig} className="h-64 w-full">
                            <BarChart data={data.fuelMonthly} accessibilityLayer>
                                <CartesianGrid vertical={false} />
                                <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                                <YAxis tickLine={false} axisLine={false} width={40} />
                                <ChartTooltip content={<ChartTooltipContent />} />
                                <Bar dataKey="liters" fill="var(--color-liters)" radius={4} />
                            </BarChart>
                        </ChartContainer>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Jadwal Service Terdekat</CardTitle>
                        <CardDescription>Service yang belum dikerjakan</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {data.upcomingServices.length === 0 ? (
                            <p className="text-muted-foreground py-6 text-center text-sm">Tidak ada jadwal service.</p>
                        ) : (
                            <ul className="divide-y">
                                {data.upcomingServices.map((service) => {
                                    const overdue = service.scheduled_at.slice(0, 10) < today();

                                    return (
                                        <li key={service.id} className="flex items-start justify-between gap-3 py-3">
                                            <div className="min-w-0">
                                                <Link href={route('vehicles.show', service.vehicle_id)} className="font-medium underline underline-offset-4">
                                                    {service.vehicle?.plate_number}
                                                </Link>
                                                <p className="text-muted-foreground truncate text-sm">{service.description}</p>
                                            </div>
                                            <div className="shrink-0 text-right text-sm">
                                                {formatDate(service.scheduled_at)}
                                                {overdue && (
                                                    <Badge variant="destructive" className="mt-1 block w-fit">
                                                        Terlambat
                                                    </Badge>
                                                )}
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

function ApproverDashboard({ data }: { data: ApproverData }) {
    const { stats } = data;

    return (
        <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <StatCard title="Menunggu Persetujuan Anda" value={stats.waiting} icon={Clock} />
                <StatCard title="Anda Setujui" value={stats.approved} icon={CheckCircle2} />
                <StatCard title="Anda Tolak" value={stats.rejected} icon={XCircle} />
            </div>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0">
                    <div className="space-y-1.5">
                        <CardTitle>Menunggu Persetujuan Terbaru</CardTitle>
                        <CardDescription>5 pemesanan terbaru yang perlu Anda proses</CardDescription>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                        <Link href={route('approvals.index')}>Lihat semua</Link>
                    </Button>
                </CardHeader>
                <CardContent>
                    {data.latest.length === 0 ? (
                        <p className="text-muted-foreground py-6 text-center text-sm">Tidak ada pemesanan yang menunggu persetujuan Anda.</p>
                    ) : (
                        <ul className="divide-y">
                            {data.latest.map((approval) => (
                                <li key={approval.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium">{approval.booking?.code}</span>
                                            <Badge variant="secondary">Level {approval.level}</Badge>
                                        </div>
                                        <p className="text-muted-foreground truncate text-sm">
                                            {approval.booking?.requester_name} · {approval.booking?.destination} · {formatDateTime(approval.booking?.start_at ?? null)}
                                        </p>
                                    </div>
                                    <Button size="sm" asChild>
                                        <Link href={route('bookings.show', approval.booking_id)}>Proses</Link>
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    )}
                </CardContent>
            </Card>
        </>
    );
}

export default function Dashboard(props: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex flex-col gap-4 p-4">
                <h1 className="text-xl font-semibold">Dashboard</h1>
                {props.role === 'admin' ? <AdminDashboard data={props.admin} /> : <ApproverDashboard data={props.approver} />}
            </div>
        </AppLayout>
    );
}
