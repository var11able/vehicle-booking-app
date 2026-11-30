import SelectField from '@/components/select-field';
import TextField from '@/components/text-field';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { ownershipLabels, toOptions, vehicleStatusLabels, vehicleTypeLabels } from '@/lib/labels';
import { type BreadcrumbItem, type Option, type Vehicle } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { type FormEventHandler } from 'react';

type VehicleForm = {
    location_id: string;
    rental_company_id: string;
    plate_number: string;
    brand: string;
    model: string;
    type: string;
    ownership: string;
    fuel_type: string;
    status: string;
};

interface Props {
    vehicle: Vehicle | null;
    locations: Option[];
    rentalCompanies: Option[];
}

export default function VehicleFormPage({ vehicle, locations, rentalCompanies }: Props) {
    const title = vehicle ? 'Ubah Kendaraan' : 'Tambah Kendaraan';
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Kendaraan', href: '/vehicles' },
        { title, href: '#' },
    ];

    const { data, setData, post, put, processing, errors } = useForm<VehicleForm>({
        location_id: vehicle?.location_id.toString() ?? '',
        rental_company_id: vehicle?.rental_company_id?.toString() ?? '',
        plate_number: vehicle?.plate_number ?? '',
        brand: vehicle?.brand ?? '',
        model: vehicle?.model ?? '',
        type: vehicle?.type ?? 'passenger',
        ownership: vehicle?.ownership ?? 'owned',
        fuel_type: vehicle?.fuel_type ?? '',
        status: vehicle?.status ?? 'available',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        if (vehicle) {
            put(route('vehicles.update', vehicle.id));
        } else {
            post(route('vehicles.store'));
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={title} />
            <div className="p-4">
                <form onSubmit={submit} className="mx-auto flex max-w-2xl flex-col gap-6 rounded-xl border p-6">
                    <h1 className="text-xl font-semibold">{title}</h1>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <TextField
                            id="plate_number"
                            label="Nomor Polisi"
                            value={data.plate_number}
                            onChange={(e) => setData('plate_number', e.target.value)}
                            error={errors.plate_number}
                        />
                        <SelectField
                            id="location_id"
                            label="Lokasi"
                            value={data.location_id}
                            onChange={(v) => setData('location_id', v)}
                            options={locations}
                            error={errors.location_id}
                        />
                        <TextField id="brand" label="Merek" value={data.brand} onChange={(e) => setData('brand', e.target.value)} error={errors.brand} />
                        <TextField id="model" label="Model" value={data.model} onChange={(e) => setData('model', e.target.value)} error={errors.model} />
                        <SelectField
                            id="type"
                            label="Jenis"
                            value={data.type}
                            onChange={(v) => setData('type', v)}
                            options={toOptions(vehicleTypeLabels)}
                            error={errors.type}
                        />
                        <TextField
                            id="fuel_type"
                            label="Bahan Bakar"
                            value={data.fuel_type}
                            onChange={(e) => setData('fuel_type', e.target.value)}
                            error={errors.fuel_type}
                        />
                        <SelectField
                            id="ownership"
                            label="Kepemilikan"
                            value={data.ownership}
                            onChange={(v) => setData('ownership', v)}
                            options={toOptions(ownershipLabels)}
                            error={errors.ownership}
                        />
                        {data.ownership === 'rented' && (
                            <SelectField
                                id="rental_company_id"
                                label="Perusahaan Rental"
                                value={data.rental_company_id}
                                onChange={(v) => setData('rental_company_id', v)}
                                options={rentalCompanies}
                                error={errors.rental_company_id}
                            />
                        )}
                        <SelectField
                            id="status"
                            label="Status"
                            value={data.status}
                            onChange={(v) => setData('status', v)}
                            options={toOptions(vehicleStatusLabels)}
                            error={errors.status}
                        />
                    </div>

                    <div className="flex justify-end gap-2">
                        <Button variant="outline" asChild>
                            <Link href={route('vehicles.index')}>Batal</Link>
                        </Button>
                        <Button type="submit" disabled={processing}>
                            Simpan
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}