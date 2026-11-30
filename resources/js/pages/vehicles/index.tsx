import FlashMessage from '@/components/flash-message';
import Pagination from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { ownershipLabels, vehicleStatusLabels, vehicleTypeLabels } from '@/lib/labels';
import { type BreadcrumbItem, type Paginated, type Vehicle } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Kendaraan', href: '/vehicles' }];
const cell = 'px-4 py-3';

export default function VehicleIndex({ vehicles }: { vehicles: Paginated<Vehicle> }) {
    const destroy = (vehicle: Vehicle) => {
        if (confirm(`Hapus kendaraan ${vehicle.plate_number}?`)) {
            router.delete(route('vehicles.destroy', vehicle.id), { preserveScroll: true });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Kendaraan" />
            <div className="flex flex-col gap-4 p-4">
                <div className="flex items-center justify-between gap-2">
                    <h1 className="text-xl font-semibold">Kendaraan</h1>
                    <Button asChild>
                        <Link href={route('vehicles.create')}>
                            <Plus /> Tambah
                        </Link>
                    </Button>
                </div>

                <FlashMessage />

                <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className={cell}>No. Polisi</th>
                                <th className={cell}>Kendaraan</th>
                                <th className={cell}>Jenis</th>
                                <th className={cell}>Kepemilikan</th>
                                <th className={cell}>Lokasi</th>
                                <th className={cell}>Status</th>
                                <th className={`${cell} text-right`}>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {vehicles.data.map((vehicle) => (
                                <tr key={vehicle.id} className="border-t">
                                    <td className={`${cell} font-medium whitespace-nowrap`}>
                                        <Link href={route('vehicles.show', vehicle.id)} className="underline underline-offset-4">
                                            {vehicle.plate_number}
                                        </Link>
                                    </td>
                                    <td className={cell}>{[vehicle.brand, vehicle.model].filter(Boolean).join(' ')}</td>
                                    <td className={cell}>{vehicleTypeLabels[vehicle.type]}</td>
                                    <td className={cell}>
                                        {ownershipLabels[vehicle.ownership]}
                                        {vehicle.rental_company && (
                                            <span className="text-muted-foreground block text-xs">{vehicle.rental_company.name}</span>
                                        )}
                                    </td>
                                    <td className={cell}>{vehicle.location?.name}</td>
                                    <td className={cell}>
                                        <Badge variant={vehicle.status === 'available' ? 'default' : 'secondary'}>
                                            {vehicleStatusLabels[vehicle.status]}
                                        </Badge>
                                    </td>
                                    <td className={cell}>
                                        <div className="flex justify-end gap-2">
                                            <Button variant="outline" size="icon" asChild>
                                                <Link href={route('vehicles.show', vehicle.id)} aria-label="Detail">
                                                    <Eye />
                                                </Link>
                                            </Button>
                                            <Button variant="outline" size="icon" asChild>
                                                <Link href={route('vehicles.edit', vehicle.id)}>
                                                    <Pencil />
                                                </Link>
                                            </Button>
                                            <Button variant="outline" size="icon" onClick={() => destroy(vehicle)}>
                                                <Trash2 />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {vehicles.data.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="text-muted-foreground px-4 py-8 text-center">
                                        Belum ada data kendaraan.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <Pagination meta={vehicles} />
            </div>
        </AppLayout>
    );
}