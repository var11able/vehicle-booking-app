import InputError from '@/components/input-error';
import SelectField from '@/components/select-field';
import TextField from '@/components/text-field';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Option } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { type FormEventHandler, type ReactNode } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Pemesanan', href: '/bookings' },
    { title: 'Buat Pemesanan', href: '/bookings/create' },
];

type BookingForm = {
    requester_name: string;
    requester_department: string;
    origin_location_id: string;
    destination: string;
    purpose: string;
    start_at: string;
    end_at: string;
    vehicle_id: string;
    driver_id: string;
    approver_l1_id: string;
    approver_l2_id: string;
};

interface Props {
    vehicles: Option[];
    drivers: Option[];
    approvers: Option[];
    locations: Option[];
}

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="flex flex-col gap-4">
            <h2 className="text-muted-foreground text-sm font-medium">{title}</h2>
            {children}
        </section>
    );
}

export default function BookingCreate({ vehicles, drivers, approvers, locations }: Props) {
    const { data, setData, post, processing, errors } = useForm<BookingForm>({
        requester_name: '',
        requester_department: '',
        origin_location_id: '',
        destination: '',
        purpose: '',
        start_at: '',
        end_at: '',
        vehicle_id: '',
        driver_id: '',
        approver_l1_id: '',
        approver_l2_id: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('bookings.store'));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Buat Pemesanan" />
            <div className="p-4">
                <form onSubmit={submit} className="mx-auto flex max-w-3xl flex-col gap-8 rounded-xl border p-6">
                    <h1 className="text-xl font-semibold">Buat Pemesanan Kendaraan</h1>

                    <Section title="Data Pemohon">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <TextField
                                id="requester_name"
                                label="Nama Pemohon"
                                value={data.requester_name}
                                onChange={(e) => setData('requester_name', e.target.value)}
                                error={errors.requester_name}
                            />
                            <TextField
                                id="requester_department"
                                label="Bagian / Departemen"
                                value={data.requester_department}
                                onChange={(e) => setData('requester_department', e.target.value)}
                                error={errors.requester_department}
                            />
                        </div>
                    </Section>

                    <Section title="Perjalanan">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <SelectField
                                id="origin_location_id"
                                label="Lokasi Asal"
                                value={data.origin_location_id}
                                onChange={(v) => setData('origin_location_id', v)}
                                options={locations}
                                error={errors.origin_location_id}
                            />
                            <TextField
                                id="destination"
                                label="Tujuan"
                                value={data.destination}
                                onChange={(e) => setData('destination', e.target.value)}
                                error={errors.destination}
                            />
                            <TextField
                                id="start_at"
                                type="datetime-local"
                                label="Waktu Mulai"
                                value={data.start_at}
                                onChange={(e) => setData('start_at', e.target.value)}
                                error={errors.start_at}
                            />
                            <TextField
                                id="end_at"
                                type="datetime-local"
                                label="Waktu Selesai"
                                value={data.end_at}
                                onChange={(e) => setData('end_at', e.target.value)}
                                error={errors.end_at}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="purpose">Keperluan</Label>
                            <Textarea id="purpose" value={data.purpose} onChange={(e) => setData('purpose', e.target.value)} />
                            <InputError message={errors.purpose} />
                        </div>
                    </Section>

                    <Section title="Kendaraan & Driver">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <SelectField
                                id="vehicle_id"
                                label="Kendaraan"
                                value={data.vehicle_id}
                                onChange={(v) => setData('vehicle_id', v)}
                                options={vehicles}
                                error={errors.vehicle_id}
                            />
                            <SelectField
                                id="driver_id"
                                label="Driver"
                                value={data.driver_id}
                                onChange={(v) => setData('driver_id', v)}
                                options={drivers}
                                error={errors.driver_id}
                            />
                        </div>
                    </Section>

                    <Section title="Persetujuan Berjenjang">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <SelectField
                                id="approver_l1_id"
                                label="Approver Level 1 (atasan pemohon)"
                                value={data.approver_l1_id}
                                onChange={(v) => setData('approver_l1_id', v)}
                                options={approvers}
                                error={errors.approver_l1_id}
                            />
                            <SelectField
                                id="approver_l2_id"
                                label="Approver Level 2"
                                value={data.approver_l2_id}
                                onChange={(v) => setData('approver_l2_id', v)}
                                options={approvers.filter((a) => a.value !== data.approver_l1_id)}
                                error={errors.approver_l2_id}
                            />
                        </div>
                    </Section>

                    <div className="flex justify-end gap-2">
                        <Button variant="outline" asChild>
                            <Link href={route('bookings.index')}>Batal</Link>
                        </Button>
                        <Button type="submit" disabled={processing}>
                            Simpan Pemesanan
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
