import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    url: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    [key: string]: unknown;
    flash: { success: string | null; error: string | null };
}

export interface User {
    id: number;
    role: 'admin' | 'approver';
    position: string | null;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
}

export interface Option {
    value: string;
    label: string;
}

export interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
}

export interface Vehicle {
    id: number;
    location_id: number;
    rental_company_id: number | null;
    plate_number: string;
    brand: string | null;
    model: string | null;
    type: string;
    ownership: string;
    fuel_type: string | null;
    status: string;
    location?: { id: number; name: string };
    rental_company?: { id: number; name: string } | null;
}

export interface Driver {
    id: number;
    location_id: number | null;
    name: string;
    phone: string | null;
    license_number: string | null;
    status: string;
    location?: { id: number; name: string } | null;
}
export interface BookingApproval {
    id: number;
    booking_id: number;
    approver_id: number;
    level: number;
    status: string;
    note: string | null;
    acted_at: string | null;
    approver?: { id: number; name: string; position?: string | null };
    booking?: Booking;
}

export interface Booking {
    id: number;
    code: string;
    admin_id: number;
    vehicle_id: number;
    driver_id: number;
    origin_location_id: number | null;
    requester_name: string;
    requester_department: string | null;
    purpose: string;
    destination: string;
    start_at: string;
    end_at: string;
    status: string;
    start_km: number | null;
    end_km: number | null;
    created_at: string;
    vehicle?: Vehicle;
    driver?: Driver;
    origin_location?: { id: number; name: string } | null;
    admin?: { id: number; name: string };
    approvals?: BookingApproval[];
    fuel_logs?: FuelLog[];
}

export interface FuelLog {
    id: number;
    vehicle_id: number;
    booking_id: number | null;
    filled_at: string;
    liters: number;
    cost: number | null;
    odometer: number | null;
    note: string | null;
    booking?: { id: number; code: string } | null;
}

export interface VehicleService {
    id: number;
    vehicle_id: number;
    scheduled_at: string;
    description: string;
    status: 'scheduled' | 'done';
    completed_at: string | null;
    cost: number | null;
    odometer: number | null;
    vehicle?: { id: number; plate_number: string; brand: string | null; model: string | null };
}
