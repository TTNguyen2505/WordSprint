import { useId } from "react";
import Button from "@/components/primitives/Button";
import Modal from "@/components/primitives/Modal";
import ModalTitle from "@/components/primitives/ModalTitle";

function ConfirmModal({
    isOpen = true,
    title,
    message,
    children,
    error = "",
    cancelLabel = "Cancel",
    confirmLabel = "Confirm",
    confirmVariant = "destructive",
    cancelIcon,
    confirmIcon,
    isConfirming = false,
    confirmDisabled = false,
    maxWidth = "max-w-[620px]",
    onCancel,
    onClose,
    onConfirm
}) {
    const titleId = useId();

    const handleCancel = () => {
        if (!isConfirming) {
            (onCancel ?? onClose)?.();
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleCancel}
            closeOnBackdropClick={!isConfirming}
            closeOnEscape={!isConfirming}
            aria-labelledby={titleId}
            maxWidth={maxWidth}
            header={<ModalTitle id={titleId}>{title}</ModalTitle>}
            body={
                <div className="text-body-default flex flex-col items-center gap-sm text-center text-content-primary">
                    {message && <p>{message}</p>}
                    {children}
                    {error && (
                        <p
                            role="alert"
                            className="text-body-sm text-content-danger"
                        >
                            {error}
                        </p>
                    )}
                </div>
            }
            footer={
                <div className="flex gap-2xl">
                    <Button
                        label={cancelLabel}
                        size="default"
                        variant="secondary"
                        leadingIcon={cancelIcon}
                        showLeadingIcon={Boolean(cancelIcon)}
                        showTrailingIcon={false}
                        disabled={isConfirming}
                        onClick={handleCancel}
                    />
                    <Button
                        label={confirmLabel}
                        size="default"
                        variant={confirmVariant}
                        leadingIcon={confirmIcon}
                        showLeadingIcon={Boolean(confirmIcon)}
                        showTrailingIcon={false}
                        disabled={isConfirming || confirmDisabled}
                        onClick={onConfirm}
                    />
                </div>
            }
        />
    );
}

export default ConfirmModal;
