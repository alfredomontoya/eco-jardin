import { Modal } from '@inertiaui/modal-react';
import { ReactNode } from 'react';

type Props = {
    title: string;
    description?: string;
    children: ReactNode;
    footer?: ReactNode;
    wide?: boolean;
};

export default function ModalShell({
    title,
    description,
    children,
    footer,
    wide = false,
}: Props) {
    return (
        <Modal maxWidth={wide ? '2xl' : 'xl'}>
            <div className="border-b border-hairline px-6 py-5">
                <h2 className="text-lg font-semibold text-foreground">{title}</h2>
                {description && <p className="mt-1 text-sm text-muted">{description}</p>}
            </div>

            <div className="max-h-[70vh] overflow-y-auto p-6">{children}</div>

            {footer && (
                <div className="flex justify-end gap-3 border-t border-hairline px-6 py-4">
                    {footer}
                </div>
            )}
        </Modal>
    );
}
