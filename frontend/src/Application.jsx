import { useEffect, useId, useState } from "react";
import Button from "@/components/primitives/Button";
import Modal from "@/components/primitives/Modal";
import ModalTitle from "@/components/primitives/ModalTitle";
import CreateUserModal from "@/modals/CreateUserModal";
import GameSettingsModal from "@/modals/GameSettingsModal";
import HelpModal from "@/modals/HelpModal";
import LeaderboardModal from "@/modals/LeaderboardModal";
import MenuScreen from "@/screens/MenuScreen";
import PlayScreen from "@/screens/PlayScreen";
import SelectProfileModal from "@/modals/SelectProfileModal";
import StageResultModal from "@/modals/StageResultModal";
import { useAppAudio } from "@/hooks/useAppAudio";
import { exitGame } from "@/services/qtBridge";
import { useActiveProfile, useAppSessionStore } from "@/stores/session.store";
import { formatTime } from "@/utils/formatTime";

function Application() {
    const [modal, setModal] = useState(null);
    const [selectedStage, setSelectedStage] = useState(null);
    const [stageRun, setStageRun] = useState(0);
    const [stageResult, setStageResult] = useState(null);
    const exitErrorTitleId = useId();
    const activeProfile = useActiveProfile();
    const status = useAppSessionStore((state) => state.status);
    const error = useAppSessionStore((state) => state.error);
    const loadProfiles = useAppSessionStore((state) => state.loadProfiles);
    const createProfile = useAppSessionStore((state) => state.createProfile);
    const updateAudio = useAppSessionStore((state) => state.updateAudio);
    const appAudio = useAppAudio(
        activeProfile
            ? {
                  musicEnabled: activeProfile.musicEnabled,
                  musicVolume: activeProfile.musicVolume,
                  soundEnabled: activeProfile.soundEnabled,
                  soundVolume: activeProfile.soundVolume
              }
            : undefined
    );

    useEffect(() => {
        loadProfiles().catch(() => {});
    }, [loadProfiles]);

    const handleExit = async () => {
        try {
            await exitGame();
        } catch (exitError) {
            setModal({ error: exitError.message });
        }
    };

    const startStage = (stage) => {
        setSelectedStage(stage);
        setStageRun((current) => current + 1);
        setStageResult(null);
        setModal(null);
    };

    const playDefaultStage = () => {
        const stages = activeProfile.stages;
        const availableStage = stages.find(
            (stage) => stage.status === "available"
        );
        const finalStage =
            stages.length > 0 &&
            stages.every((stage) => stage.status === "solved")
                ? stages[stages.length - 1]
                : null;

        const stageToPlay = availableStage ?? finalStage;
        if (stageToPlay) startStage(stageToPlay);
    };

    const quitStage = () => {
        setSelectedStage(null);
        setStageResult(null);
        setModal(null);
        loadProfiles().catch(() => {});
    };

    if (status !== "ready") {
        return (
            <main className="flex h-[900px] w-[1200px] flex-col items-center justify-center gap-md bg-surface-canvas">
                {status === "error" ? (
                    <>
                        <p role="alert">{error}</p>
                        <Button
                            label="Retry"
                            showLeadingIcon={false}
                            showTrailingIcon={false}
                            onClick={() => loadProfiles().catch(() => {})}
                        />
                    </>
                ) : (
                    <p role="status">Loading profiles...</p>
                )}
            </main>
        );
    }

    if (!activeProfile) {
        return (
            <main className="flex h-[900px] w-[1200px] flex-col items-center justify-center gap-md bg-surface-canvas">
                <p>No profiles yet. Create one to begin.</p>
                <Button
                    label="Create profile"
                    showLeadingIcon={false}
                    showTrailingIcon={false}
                    onClick={() => setModal("create")}
                />
                {modal === "create" && (
                    <CreateUserModal
                        onClose={() => setModal(null)}
                        onCreate={async (name) => {
                            await createProfile(name);
                            setModal(null);
                        }}
                    />
                )}
            </main>
        );
    }

    if (selectedStage) {
        const nextStage = activeProfile.stages.find(
            (stage) => stage.id === stageResult?.nextStageId
        );

        return (
            <>
                <div inert={Boolean(stageResult)}>
                    <PlayScreen
                        key={stageRun}
                        stageId={selectedStage.id}
                        userId={activeProfile.id}
                        username={activeProfile.name}
                        topic={selectedStage.topic}
                        level={selectedStage.level}
                        initialMusicEnabled={activeProfile.musicEnabled}
                        initialMusicVolume={activeProfile.musicVolume}
                        initialSoundEnabled={activeProfile.soundEnabled}
                        initialSoundVolume={activeProfile.soundVolume}
                        onAudioSettingsChange={appAudio.applySettings}
                        onSaveAudioSettings={updateAudio}
                        onReplay={() => startStage(selectedStage)}
                        onQuit={quitStage}
                        onComplete={(result) => {
                            setStageResult(result);
                            loadProfiles().catch(() => {});
                        }}
                    />
                </div>
                {stageResult && modal !== "leaderboard" && (
                    <StageResultModal
                        result={
                            stageResult.reason === "timeUp"
                                ? "timeUp"
                                : !stageResult.passed
                                  ? "failed"
                                  : "stageCleared"
                        }
                        passed={stageResult.passed}
                        stageTitle={`${selectedStage.stageId}: ${selectedStage.topic}`}
                        solved={stageResult.solved}
                        total={stageResult.total}
                        playTime={formatTime(stageResult.completionTime)}
                        score={stageResult.score}
                        passScore={stageResult.passScore}
                        nextStageTitle={
                            nextStage
                                ? `${nextStage.stageId}: ${nextStage.topic}`
                                : undefined
                        }
                        nextStageLevel={nextStage?.level}
                        onNextStage={
                            nextStage && stageResult.nextStageUnlocked
                                ? () => startStage(nextStage)
                                : undefined
                        }
                        onReplay={() => startStage(selectedStage)}
                        onQuit={quitStage}
                        onLeaderboard={() => setModal("leaderboard")}
                    />
                )}
                {modal === "leaderboard" && (
                    <LeaderboardModal onClose={() => setModal(null)} />
                )}
            </>
        );
    }

    return (
        <>
            <MenuScreen
                username={activeProfile.name}
                score={activeProfile.score}
                stages={activeProfile.stages}
                onSwitchProfile={() => setModal("profiles")}
                onLeaderboard={() => setModal("leaderboard")}
                onPlay={playDefaultStage}
                onHelp={() => setModal("help")}
                onSettings={() => setModal("settings")}
                onExit={handleExit}
                onStageAction={startStage}
            />
            {modal === "leaderboard" && (
                <LeaderboardModal onClose={() => setModal(null)} />
            )}
            {modal === "help" && <HelpModal onClose={() => setModal(null)} />}
            {modal === "settings" && (
                <GameSettingsModal
                    initialMusicEnabled={activeProfile.musicEnabled}
                    initialMusicVolume={activeProfile.musicVolume}
                    initialSoundEnabled={activeProfile.soundEnabled}
                    initialSoundVolume={activeProfile.soundVolume}
                    onSave={updateAudio}
                    onPreviewSettings={appAudio.applySettings}
                    onClose={() => setModal(null)}
                />
            )}
            {modal === "profiles" && (
                <SelectProfileModal
                    onClose={() => setModal(null)}
                    onAdd={() => setModal("create")}
                />
            )}
            {modal === "create" && (
                <CreateUserModal
                    onClose={() => setModal("profiles")}
                    onCreate={async (name) => {
                        await createProfile(name);
                        setModal("profiles");
                    }}
                />
            )}
            {modal?.error && (
                <Modal
                    onClose={() => setModal(null)}
                    aria-labelledby={exitErrorTitleId}
                    maxWidth="max-w-[580px]"
                    header={
                        <ModalTitle id={exitErrorTitleId}>Exit game</ModalTitle>
                    }
                    body={
                        <p
                            role="alert"
                            className="text-body-default text-center"
                        >
                            {modal.error}
                        </p>
                    }
                    footer={
                        <Button
                            label="Close"
                            size="default"
                            variant="secondary"
                            showLeadingIcon={false}
                            showTrailingIcon={false}
                            onClick={() => setModal(null)}
                        />
                    }
                />
            )}
        </>
    );
}

export default Application;
