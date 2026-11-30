import { Alert, AlertDescription } from '@/components/ui/alert';
import { type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';

export default function FlashMessage() {
    const { flash } = usePage<SharedData>().props;

    if (!flash.success && !flash.error) {
        return null;
    }

    return (
        <Alert variant={flash.error ? 'destructive' : 'default'}>
            <AlertDescription>{flash.error ?? flash.success}</AlertDescription>
        </Alert>
    );
}