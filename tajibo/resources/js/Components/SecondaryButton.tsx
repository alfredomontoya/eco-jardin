import { ButtonHTMLAttributes } from 'react';

export default function SecondaryButton({
    type = 'button',
    className = '',
    disabled,
    children,
    ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            {...props}
            type={type}
            className={
                'btn-jardin btn-jardin-secundario focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-text focus-visible:ring-offset-2 ' +
                className
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}
