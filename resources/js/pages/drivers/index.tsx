import FlashMessage from '@/components/flash-message';
import Pagination from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { driverStatusLabels } from '@/lib/labels';
import { type BreadcrumbItem, type Driver, type Paginated } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Driver', href: '/drivers' }];
const cell = 'px-4 py-3';

export default function DriverIndex({ drivers }: { drivers: Paginated<Driver> }) {
    const destroy = (driver: Driver) => {
        if (confirm(`Hapus driver ${driver.name}?`)) {
            router.delete(route('drivers.destroy', driver.id), { preserveScroll: true });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Driver" />
            <div className="flex flex-col gap-4 p-4">
                <div className="flex items-center justify-between gap-2">
                    <h1 className="text-xl font-semibold">Driver</h1>
                    <Button asChild>
                        <Link href={route('drivers.create')}>
                            <Plus /> Tambah
                        </Link>
                    </Button>
                </div>

                <FlashMessage />

                <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className={cell}>Nama</th>
                                <th className={cell}>Telepon</th>
                                <th className={cell}>No. SIM</th>
                                <th className={cell}>Lokasi</th>
                                <th className={cell}>Status</th>
                                <th className={`${cell} text-right`}>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {drivers.data.map((driver) => (
                                <tr key={driver.id} className="border-t">
                                    <td className={`${cell} font-medium whitespace-nowrap`}>{driver.name}</td>
                                    <td className={cell}>{driver.phone ?? '-'}</td>
                                    <td className={cell}>{driver.license_number ?? '-'}</td>
                                    <td className={cell}>{driver.location?.name ?? '-'}</td>
                                    <td className={cell}>
                                        <Badge variant={driver.status === 'available' ? 'default' : 'secondary'}>
                                            {driverStatusLabels[driver.status]}
                                        </Badge>
                                    </td>
                                    <td className={cell}>
                                        <div className="flex justify-end gap-2">
                                            <Button variant="outline" size="icon" asChild>
                                                <Link href={route('drivers.edit', driver.id)}>
                                                    <Pencil />
                                                </Link>
                                            </Button>
                                            <Button variant="outline" size="icon" onClick={() => destroy(driver)}>
                                                <Trash2 />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {drivers.data.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="text-muted-foreground px-4 py-8 text-center">
                                        Belum ada data driver.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <Pagination meta={drivers} />
            </div>
        </AppLayout>
    );
}