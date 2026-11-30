import { Button } from '@/components/ui/button';
import { type Paginated } from '@/types';
import { Link } from '@inertiajs/react';

export default function Pagination({ meta }: { meta: Paginated<unknown> }) {
    if (meta.last_page <= 1) {
        return null;
    }

    return (
        <div className="flex flex-col items-center justify-between gap-2 text-sm sm:flex-row">
            <span className="text-muted-foreground">
                Halaman {meta.current_page} dari {meta.last_page} · {meta.total} data
            </span>
            <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={!meta.prev_page_url} asChild={!!meta.prev_page_url}>
                    {meta.prev_page_url ? <Link href={meta.prev_page_url} preserveScroll>Sebelumnya</Link> : <span>Sebelumnya</span>}
                </Button>
                <Button variant="outline" size="sm" disabled={!meta.next_page_url} asChild={!!meta.next_page_url}>
                    {meta.next_page_url ? <Link href={meta.next_page_url} preserveScroll>Berikutnya</Link> : <span>Berikutnya</span>}
                </Button>
            </div>
        </div>
    );
}