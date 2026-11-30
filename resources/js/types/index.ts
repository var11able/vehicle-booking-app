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
    [key: string]: unknown; // This allows for additional properties...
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