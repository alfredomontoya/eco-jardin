<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="color-scheme" content="light dark">
        <meta name="theme-color" content="#eae5dc" media="(prefers-color-scheme: light)">
        <meta name="theme-color" content="#151515" media="(prefers-color-scheme: dark)">
        <script>
            (() => {
                const root = document.documentElement;
                let theme = 'auto';

                try {
                    const saved = localStorage.getItem('jardin-theme');
                    if (saved === 'light' || saved === 'dark') {
                        theme = saved;
                    }
                } catch (_) {
                    // Sin almacenamiento: se respeta el sistema.
                }

                root.dataset.theme = theme;

                if (theme !== 'auto') {
                    const content = theme === 'light' ? '#eae5dc' : '#151515';
                    document
                        .querySelectorAll('meta[name="theme-color"]')
                        .forEach((meta) => {
                            meta.removeAttribute('media');
                            meta.setAttribute('content', content);
                        });
                }
            })();
        </script>
        <link rel="icon" type="image/svg+xml" href="{{ asset('favicon.svg') }}">

        <title inertia>{{ config('app.name', 'Jardín · Toborochi') }}</title>

        <!-- Fonts -->
        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=figtree:400,500,600&display=swap" rel="stylesheet" />

        <!-- Scripts -->
        @routes
        @viteReactRefresh
        @vite(['resources/js/app.tsx', "resources/js/Pages/{$page['component']}.tsx"])
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        @inertia
    </body>
</html>
