import '../css/app.css';

import { ModalLink, putConfig, renderApp } from '@inertiaui/modal-react';
import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

putConfig({
    navigate: true,
    modal: {
        paddingClasses: '',
        panelClasses:
            'bg-surface-elevated text-foreground rounded-2xl border border-hairline shadow-panel',
        maxWidth: '2xl',
    },
    slideover: {
        paddingClasses: '',
        panelClasses:
            'bg-surface-elevated text-foreground min-h-screen border-s border-hairline shadow-panel',
        maxWidth: 'md',
    },
});

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.tsx`,
            import.meta.glob('./Pages/**/*.tsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(renderApp(App, props));
    },
    progress: {
        color: 'var(--color-brand)',
    },
});

export { ModalLink };
