import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';
import { PropsWithChildren } from 'react';

export default function Guest({ children }: PropsWithChildren) {
    return (
        <div className="bg-jardin-glow flex min-h-screen flex-col items-center px-4 pt-6 text-foreground sm:justify-center sm:pt-0">
            <div className="flex flex-col items-center gap-2">
                <Link href="/" aria-label="Ir al inicio">
                    <ApplicationLogo className="h-20 w-20 drop-shadow-sm" />
                </Link>
                <div className="text-center">
                    <p className="text-lg font-semibold tracking-wide">Jardín</p>
                    <p className="text-xs uppercase tracking-[0.2em] text-muted">
                        Club de Nutrición · Toborochi
                    </p>
                </div>
            </div>

            <div className="card-jardin mt-6 w-full px-6 py-4 shadow-sm sm:max-w-md">
                {children}
            </div>
        </div>
    );
}
