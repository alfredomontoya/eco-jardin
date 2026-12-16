import DangerButton from '@/Components/DangerButton';
import Modal from '@/Components/Modal';
import SecondaryButton from '@/Components/SecondaryButton';

type Props = {
    open: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    busy?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
};

export default function ConfirmDialog({
    open,
    title,
    message,
    confirmLabel = 'Confirmar',
    busy = false,
    onConfirm,
    onCancel,
}: Props) {
    return (
        <Modal show={open} onClose={onCancel} closeable={!busy} maxWidth="md">
            <div className="border-b border-hairline px-6 py-4">
                <h3 className="text-lg font-semibold text-foreground">{title}</h3>
            </div>
            <div className="space-y-6 p-6">
                <p className="text-sm leading-relaxed text-muted">{message}</p>
                <div className="flex justify-end gap-3">
                    <SecondaryButton onClick={onCancel} disabled={busy}>
                        Cancelar
                    </SecondaryButton>
                    <DangerButton onClick={onConfirm} disabled={busy}>
                        {confirmLabel}
                    </DangerButton>
                </div>
            </div>
        </Modal>
    );
}
