import { useId, useState } from "react";
import AddIcon from "@/assets/icons/add.svg?react";
import CloseIcon from "@/assets/icons/close.svg?react";
import Button from "@/components/primitives/Button";
import Modal from "@/components/primitives/Modal";
import ModalTitle from "@/components/primitives/ModalTitle";
import ProfileRecord from "@/components/composite/ProfileRecord";
import { useAppSessionStore } from "@/stores/session.store";

function SelectProfileModal({ isOpen = true, onClose, onAdd }) {
    const titleId = useId();
    const profiles = useAppSessionStore((state) => state.profiles);
    const activeId = useAppSessionStore((state) => state.activeId);
    const switchProfile = useAppSessionStore((state) => state.switchProfile);
    const deleteProfile = useAppSessionStore((state) => state.deleteProfile);
    const [profileToDelete, setProfileToDelete] = useState(null);
    const [deleteError, setDeleteError] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);

    const cancelDelete = () => {
        if (!isDeleting) {
            setProfileToDelete(null);
            setDeleteError("");
        }
    };

    const confirmDelete = async () => {
        setDeleteError("");
        setIsDeleting(true);
        try {
            await deleteProfile(profileToDelete.id);
            setProfileToDelete(null);
        } catch (error) {
            setDeleteError(error.message);
        } finally {
            setIsDeleting(false);
        }
    };

    if (profileToDelete) {
        return (
            <Modal
                isOpen={isOpen}
                onClose={cancelDelete}
                closeOnBackdropClick={!isDeleting}
                closeOnEscape={!isDeleting}
                aria-labelledby={titleId}
                maxWidth="max-w-[620px]"
                header={<ModalTitle id={titleId}>DELETE PROFILE</ModalTitle>}
                body={
                    <div className="text-center">
                        <p>
                            Delete {profileToDelete.name}? This permanently
                            removes the profile and all its stage records.
                        </p>
                        {deleteError && <p role="alert">{deleteError}</p>}
                    </div>
                }
                footer={
                    <div className="flex gap-2xl">
                        <Button
                            label="Cancel"
                            size="default"
                            variant="secondary"
                            showLeadingIcon={false}
                            showTrailingIcon={false}
                            disabled={isDeleting}
                            onClick={cancelDelete}
                        />
                        <Button
                            label={isDeleting ? "Deleting..." : "Delete"}
                            size="default"
                            variant="destructive"
                            showLeadingIcon={false}
                            showTrailingIcon={false}
                            disabled={isDeleting}
                            onClick={confirmDelete}
                        />
                    </div>
                }
            />
        );
    }

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            aria-labelledby={titleId}
            maxWidth="max-w-[620px]"
            header={<ModalTitle id={titleId}>SELECT A PROFILE</ModalTitle>}
            body={
                <div
                    role="table"
                    aria-label="Profiles"
                    className="max-h-[400px] w-max overflow-y-auto"
                >
                    <ProfileRecord
                        type="Header"
                        className="sticky top-0 z-10"
                    />
                    {profiles.map((profile) => (
                        <ProfileRecord
                            key={profile.id}
                            type={
                                profile.id === activeId ? "Active" : "Default"
                            }
                            playerName={profile.name}
                            progress={profile.progress}
                            deleteAriaLabel={`Delete ${profile.name}`}
                            onDelete={() => setProfileToDelete(profile)}
                            onSelect={
                                profile.id === activeId
                                    ? undefined
                                    : () => switchProfile(profile.id)
                            }
                        />
                    ))}
                </div>
            }
            footer={
                <div className="flex gap-2xl">
                    <Button
                        label="Close"
                        size="default"
                        variant="secondary"
                        leadingIcon={<CloseIcon className="size-full" />}
                        showTrailingIcon={false}
                        onClick={onClose}
                    />
                    <Button
                        label="Add"
                        size="default"
                        leadingIcon={<AddIcon className="size-full" />}
                        showTrailingIcon={false}
                        onClick={onAdd}
                    />
                </div>
            }
        />
    );
}

export default SelectProfileModal;
