import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { type ComponentProps } from 'react';

interface Props extends ComponentProps<'input'> {
    id: string;
    label: string;
    error?: string;
}

export default function TextField({ id, label, error, ...props }: Props) {
    return (
        <div className="grid gap-2">
            <Label htmlFor={id}>{label}</Label>
            <Input id={id} {...props} />
            <InputError message={error} />
        </div>
    );
}