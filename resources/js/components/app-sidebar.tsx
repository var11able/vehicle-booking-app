import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { CalendarCheck, Car, ClipboardCheck, FileSpreadsheet, History, LayoutGrid, ScrollText, UserRound } from 'lucide-react';
import AppLogo from './app-logo';

const adminNavItems: NavItem[] = [
    { title: 'Dashboard', url: '/dashboard', icon: LayoutGrid },
    { title: 'Pemesanan', url: '/bookings', icon: CalendarCheck },
    { title: 'Kendaraan', url: '/vehicles', icon: Car },
    { title: 'Driver', url: '/drivers', icon: UserRound },
    { title: 'Laporan', url: '/reports', icon: FileSpreadsheet },
    { title: 'Log Aktivitas', url: '/activity-logs', icon: ScrollText },
];

const approverNavItems: NavItem[] = [
    { title: 'Dashboard', url: '/dashboard', icon: LayoutGrid },
    { title: 'Persetujuan', url: '/approvals', icon: ClipboardCheck },
    { title: 'Riwayat Persetujuan', url: '/approvals/history', icon: History },
];

export function AppSidebar() {
    const { auth } = usePage<SharedData>().props;
    const items = auth.user.role === 'admin' ? adminNavItems : approverNavItems;

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={items} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}