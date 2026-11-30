import SelectField from '@/components/select-field';
import TextField from '@/components/text-field';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { driverStatusLabels, toOptions } from '@/lib/labels';
import { type BreadcrumbItem, type Driver, type Option } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { type FormEventHandler } from 'react';

type DriverForm = {
    location_id: string;
    name: string;
    phone: string;
    license_number: string;
    status: string;
};

interface Props {
    driver: Driver | null;
    locations: Option[];
}

export default function DriverFormPage({ driver, locations }: Props) {
    const title = driver ? 'Ubah Driver' : 'Tambah Driver';
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Driver', href: '/drivers' },
        { title, href: '#' },
    ];

    const { data, setData, post, put, processing, errors } = useForm<DriverForm>({
        location_id: driver?.location_id?.toString() ?? '',
        name: driver?.name ?? '',
        phone: driver?.phone ?? '',
        license_number: driver?.license_number ?? '',
        status: driver?.status ?? 'available',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        if (driver) {
            put(route('drivers.update', driver.id));
        } else {
            post(route('drivers.store'));
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={title} />
            <div className="p-4">
                <form onSubmit={submit} className="mx-auto flex max-w-2xl flex-col gap-6 rounded-xl border p-6">
                    <h1 className="text-xl font-semibold">{title}</h1>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <TextField id="name" label="Nama" value={data.name} onChange={(e) => setData('name', e.target.value)} error={errors.name} />
                        <TextField id="phone" label="Telepon" value={data.phone} onChange={(e) => setData('phone', e.target.value)} error={errors.phone} />
                        <TextField
                            id="license_number"
                            label="Nomor SIM"
                            value={data.license_number}
                            onChange={(e) => setData('license_number', e.target.value)}
                            error={errors.license_number}
                        />
                        <SelectField
                            id="location_id"
                            label="Lokasi"
                            value={data.location_id}
                            onChange={(v) => setData('location_id', v)}
                            options={locations}
                            error={errors.location_id}
                        />
                        <SelectField
                            id="status"
                            label="Status"
                            value={data.status}
                            onChange={(v) => setData('status', v)}
                            options={toOptions(driverStatusLabels)}
                            error={errors.status}
                        />
                    </div>

                    <div className="flex justify-end gap-2">
                        <Button variant="outline" asChild>
                            <Link href={route('drivers.index')}>Batal</Link>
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