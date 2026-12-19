import "../css/app.css";

import {
  ModalLink,
  putConfig,
  renderApp,
  type PageProps as ModalPageProps,
} from "@inertiaui/modal-react";
import { createInertiaApp } from "@inertiajs/react";
import type { ComponentType, ReactNode } from "react";
import { resolvePageComponent } from "laravel-vite-plugin/inertia-helpers";
import { createRoot } from "react-dom/client";

const appName = import.meta.env.VITE_APP_NAME || "Laravel";

putConfig({
  navigate: true,
  modal: {
    paddingClasses: "",
    panelClasses:
      "bg-surface-elevated text-foreground rounded-2xl border border-hairline shadow-panel",
    maxWidth: "2xl",
    closeButton: true,
    closeExplicitly: false,
    closeOnClickOutside: true,
    position: "center",
  },
  slideover: {
    paddingClasses: "",
    panelClasses:
      "bg-surface-elevated text-foreground min-h-screen border-s border-hairline shadow-panel",
    maxWidth: "md",
    closeButton: true,
    closeExplicitly: false,
    closeOnClickOutside: true,
    position: "right",
  },
});

type RenderInertiaAppProps = {
  Component: ComponentType & {
    layout?: ((page: ReactNode) => ReactNode) | ComponentType[];
  };
  props: Record<string, unknown>;
  key: string;
};

type RenderAppComponent = ComponentType<{
  children: (props: RenderInertiaAppProps) => ReactNode;
}>;

createInertiaApp({
  title: (title) => `${title} - ${appName}`,
  resolve: (name) =>
    resolvePageComponent(
      `./Pages/${name}.tsx`,
      import.meta.glob("./Pages/**/*.tsx"),
    ),
  setup({ el, App, props }) {
    const root = createRoot(el);
    root.render(
      renderApp(
        App as unknown as RenderAppComponent,
        props as unknown as ModalPageProps,
      ),
    );
  },
  progress: {
    color: "var(--color-brand)",
  },
});

export { ModalLink };
