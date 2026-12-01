import { useId, useState } from "react";
import ExitIcon from "@/assets/icons/exit.svg?react";
import PlayIcon from "@/assets/icons/play.svg?react";
import ReplayIcon from "@/assets/icons/replay.svg?react";
import AudioSettings from "@/components/composite/AudioSettings";
import Button from "@/components/primitives/Button";
import InfoPill from "@/components/primitives/InfoPill";
import ConfirmModal from "@/modals/ConfirmModal";
import Modal from "@/components/primitives/Modal";
import ModalTitle from "@/components/primitives/ModalTitle";

function PauseModal({
    isOpen = true,
    solved,
    total,
    timeLeft,
    score,
    initialMusicEnabled = true,
    initialMusicVolume = 100,
    initialSoundEnabled = true,
    initialSoundVolume = 100,
    onMusicToggle,
    onMusicVolumeChange,
    onSoundToggle,
    onSoundVolumeChange,
    onAudioSettingsChange,
    onSaveSettings,
    onResume,
    onReplay,
    onQuit
}) {
    const titleId = useId();
    const [pendingAction, setPendingAction] = useState(null);
    const [settings, setSettings] = useState(() => ({
        musicEnabled: initialMusicEnabled,
        musicVolume: initialMusicVolume,
        soundEnabled: initialSoundEnabled,
        soundVolume: initialSoundVolume
    }));

    const settingCallbacks = {
        musicEnabled: onMusicToggle,
        musicVolume: onMusicVolumeChange,
        soundEnabled: onSoundToggle,
        soundVolume: onSoundVolumeChange
    };

    const updateSetting = (key, value) => {
        settingCallbacks[key]?.(value);
        setSettings((current) => {
            const nextSettings = { ...current, [key]: value };
            onAudioSettingsChange?.(nextSettings);
            return nextSettings;
        });
    };

    const withSavedSettings = (action) => () => {
        Promise.resolve(onSaveSettings?.(settings)).catch(() => {});
        action?.();
    };

    const handleResume = () => {
        setPendingAction(null);
        withSavedSettings(onResume)();
    };

    const confirmDialogs = {
        replay: {
            title: "RESTART STAGE?",
            message:
                "Restart this stage from the beginning? Your current progress and score in this round will be lost.",
            confirmLabel: "REPLAY",
            confirmVariant: "primary",
            confirmIcon: <ReplayIcon className="size-full" />,
            action: onReplay
        },
        quit: {
            title: "QUIT TO MENU?",
            message:
                "Quit to the main menu? Your current progress in this stage will be lost.",
            confirmLabel: "QUIT TO MENU",
            confirmVariant: "destructive",
            confirmIcon: <ExitIcon className="size-full" />,
            action: onQuit
        }
    };

    const activeConfirmation =
        isOpen && pendingAction ? confirmDialogs[pendingAction] : null;

    if (activeConfirmation) {
        return (
            <ConfirmModal
                isOpen={isOpen}
                title={activeConfirmation.title}
                message={activeConfirmation.message}
                cancelLabel="Cancel"
                confirmLabel={activeConfirmation.confirmLabel}
                confirmVariant={activeConfirmation.confirmVariant}
                confirmIcon={activeConfirmation.confirmIcon}
                onCancel={() => setPendingAction(null)}
                onConfirm={() => {
                    setPendingAction(null);
                    withSavedSettings(activeConfirmation.action)();
                }}
            />
        );
    }

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleResume}
            aria-labelledby={titleId}
            header={<ModalTitle id={titleId}>GAME PAUSED</ModalTitle>}
            body={
                <div className="flex w-[640px] flex-col gap-xl">
                    <div className="flex items-center justify-between gap-xs">
                        <InfoPill
                            label="Quiz Solved"
                            value={`${solved}/${total}`}
                            showLeadingIcon={false}
                            showTrailingIcon={false}
                        />
                        <InfoPill
                            label="Time left"
                            value={timeLeft}
                            showLeadingIcon={false}
                            showTrailingIcon={false}
                        />
                        <InfoPill
                            label="Total Score"
                            value={score}
                            showLeadingIcon={false}
                            showTrailingIcon={false}
                        />
                    </div>
                    <AudioSettings
                        {...settings}
                        onMusicToggle={(value) =>
                            updateSetting("musicEnabled", value)
                        }
                        onMusicVolumeChange={(value) =>
                            updateSetting("musicVolume", value)
                        }
                        onSoundToggle={(value) =>
                            updateSetting("soundEnabled", value)
                        }
                        onSoundVolumeChange={(value) =>
                            updateSetting("soundVolume", value)
                        }
                    />
                </div>
            }
            footer={
                <div className="flex w-[640px] flex-col gap-md">
                    <Button
                        label="RESUME GAME"
                        size="large"
                        className="w-full"
                        leadingIcon={<PlayIcon className="size-full" />}
                        showTrailingIcon={false}
                        onClick={handleResume}
                    />
                    <div className="flex gap-lg">
                        <Button
                            label="REPLAY"
                            variant="secondary"
                            size="large"
                            className="flex-1"
                            leadingIcon={<ReplayIcon className="size-full" />}
                            showTrailingIcon={false}
                            onClick={() => setPendingAction("replay")}
                        />
                        <Button
                            label="QUIT TO MENU"
                            variant="destructive"
                            size="large"
                            className="flex-1"
                            leadingIcon={<ExitIcon className="size-full" />}
                            showTrailingIcon={false}
                            onClick={() => setPendingAction("quit")}
                        />
                    </div>
                </div>
            }
        />
    );
}

export default PauseModal;
