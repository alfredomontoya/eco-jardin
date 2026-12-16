import { ButtonHTMLAttributes } from 'react';

export default function DangerButton({
    className = '',
    disabled,
    children,
    ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            {...props}
            className={
                'btn-jardin btn-jardin-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger-text focus-visible:ring-offset-2 ' +
                className
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}
