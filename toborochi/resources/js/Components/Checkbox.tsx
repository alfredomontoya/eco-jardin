import { InputHTMLAttributes } from 'react';

export default function Checkbox({
    className = '',
    ...props
}: InputHTMLAttributes<HTMLInputElement>) {
    return (
        <input
            {...props}
            type="checkbox"
            className={
                'rounded border-border bg-surface text-secondary-text accent-secondary shadow-sm focus-visible:ring-2 focus-visible:ring-brand-text ' +
                className
            }
        />
    );
}
