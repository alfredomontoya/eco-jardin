import { HTMLAttributes } from 'react';

export default function InputError({
    message,
    className = '',
    ...props
}: HTMLAttributes<HTMLParagraphElement> & { message?: string }) {
    return message ? (
        <p
            {...props}
            role="alert"
            className={'flex items-start gap-1 text-sm text-danger-text ' + className}
        >
            <span aria-hidden="true">⚠</span>
            <span>{message}</span>
        </p>
    ) : null;
}
