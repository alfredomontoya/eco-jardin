import {
    AutoIcon,
    CheckIcon as ThemeCheckIcon,
    MoonIcon,
    SunIcon,
} from '@/Components/AppIcons';
import { useEffect, useState } from 'react';

type Theme = 'auto' | 'light' | 'dark';

const STORAGE_KEY = 'jardin-theme';

function readInitialTheme(): Theme {
    const current = document.documentElement.dataset.theme;
    if (current === 'light' || current === 'dark' || current === 'auto') {
        return current;
    }

    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === 'light' || saved === 'dark') {
            return saved;
        }
    } catch (_) {
        // Sin almacenamiento: se respeta el sistema.
    }

    return 'auto';
}

function readSystemDark(): boolean {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export default function ThemeToggle({ compact = false }: { compact?: boolean }) {
    const [theme, setTheme] = useState<Theme>(readInitialTheme);
    const [systemDark, setSystemDark] = useState<boolean>(readSystemDark);

    const isDark = theme === 'dark' || (theme === 'auto' && systemDark);
    const modeLabel = isDark ? 'Oscuro' : 'Claro';
    const themeLabel = theme === 'auto' ? `Auto · ${modeLabel}` : modeLabel;

    useEffect(() => {
        document.documentElement.dataset.theme = theme;

        const metas = Array.from(
            document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'),
        );

        if (theme === 'auto') {
            metas.forEach((meta, index) => {
                if (index === 0) {
                    meta.media = '(prefers-color-scheme: light)';
                    meta.content = '#eae5dc';
                } else {
                    meta.media = '(prefers-color-scheme: dark)';
                    meta.content = '#151515';
                }
            });
        } else {
            const content = theme === 'light' ? '#eae5dc' : '#151515';
            metas.forEach((meta) => {
                meta.removeAttribute('media');
                meta.setAttribute('content', content);
            });
        }

        try {
            if (theme === 'auto') {
                localStorage.removeItem(STORAGE_KEY);
            } else {
                localStorage.setItem(STORAGE_KEY, theme);
            }
        } catch (_) {
            // La preferencia no se persiste si el navegador lo impide.
        }
    }, [theme]);

    useEffect(() => {
        const media = window.matchMedia('(prefers-color-scheme: dark)');
        const onChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);

        media.addEventListener('change', onChange);
        return () => media.removeEventListener('change', onChange);
    }, []);

    useEffect(() => {
        const onStorage = () => setTheme(readInitialTheme());
        window.addEventListener('storage', onStorage);
        return () => window.removeEventListener('storage', onStorage);
    }, []);

    const toggleDark = () => {
        const target: Theme = isDark ? 'light' : 'dark';
        const systemTheme: Theme = systemDark ? 'dark' : 'light';

        // Si coincide con el sistema, volver a Auto en lugar de fijar el valor.
        setTheme(target === systemTheme ? 'auto' : target);
    };

    const focusClasses =
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-text focus-visible:ring-offset-2';

    return (
        <div
            className={
                compact
                    ? 'flex flex-col items-center gap-2'
                    : 'flex items-center gap-2'
            }
        >
            <button
                type="button"
                role="switch"
                aria-checked={isDark}
                aria-label="Modo oscuro"
                title={compact ? `Tema: ${themeLabel}` : undefined}
                onClick={toggleDark}
                className={
                    'sidebar-link' +
                    (compact ? ' sidebar-link-collapsed' : '') +
                    ' ' +
                    focusClasses
                }
            >
                <span aria-hidden="true" className="inline-flex shrink-0">
                    {isDark ? (
                        <MoonIcon className="h-5 w-5" />
                    ) : (
                        <SunIcon className="h-5 w-5" />
                    )}
                </span>
                {!compact && (
                    <span className="min-w-0 flex-1 text-start">
                        <span className="block truncate text-sm font-medium text-foreground">
                            Tema
                        </span>
                        <span className="block truncate text-xs text-muted">
                            {themeLabel}
                        </span>
                    </span>
                )}
            </button>

            <button
                type="button"
                aria-pressed={theme === 'auto'}
                aria-label="Auto: seguir el tema del sistema"
                title="Auto: seguir el tema del sistema"
                onClick={() => setTheme('auto')}
                className={
                    'sidebar-link w-auto gap-2 text-muted' +
                    (compact ? ' sidebar-link-collapsed' : '') +
                    ' ' +
                    focusClasses
                }
            >
                <AutoIcon className="h-4 w-4" />
                {!compact && <span className="text-xs font-medium">Auto</span>}
                {theme === 'auto' && (
                    <ThemeCheckIcon className="h-4 w-4 text-brand-text" />
                )}
            </button>
        </div>
    );
}
