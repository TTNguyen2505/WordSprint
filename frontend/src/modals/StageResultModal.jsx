import { useId } from "react";
import ArrowForwardIcon from "@/assets/icons/arrow-forward-2.svg?react";
import ExitIcon from "@/assets/icons/exit.svg?react";
import ReplayIcon from "@/assets/icons/replay.svg?react";
import TrophyIcon from "@/assets/icons/trophy.svg?react";
import Badge from "@/components/primitives/Badge";
import Button from "@/components/primitives/Button";
import InfoPill from "@/components/primitives/InfoPill";
import Modal from "@/components/primitives/Modal";
import ModalTitle from "@/components/primitives/ModalTitle";
import ProgressSummaryCard from "@/components/composite/ProgressSummaryCard";

const badgeLabels = {
    stageCleared: "STAGE CLEARED",
    campaignCleared: "ALL STAGES CLEARED",
    timeUp: "TIME'S UP",
    failed: "STAGE NOT CLEARED"
};

function StageResultModal({
    isOpen = true,
    result = "stageCleared",
    stageTitle,
    solved,
    total,
    playTime,
    score,
    rank,
    nextStageTitle,
    nextStageLevel,
    campaignScore,
    passScore,
    passed = result !== "timeUp" && result !== "failed",
    onClose,
    onNextStage,
    onLeaderboard,
    onReplay,
    onQuit
}) {
    const titleId = useId();
    const isCampaignCleared = result === "campaignCleared";
    const canAdvance = passed && Boolean(onNextStage);
    const retryFirst = !passed;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            aria-labelledby={titleId}
            header={
                <div className="flex w-full flex-col items-center gap-lg">
                    <Badge
                        type={passed ? "Success" : "Danger"}
                        showIcon={false}
                    >
                        {badgeLabels[result]}
                    </Badge>
                    <ModalTitle id={titleId} className="uppercase">
                        {stageTitle}
                    </ModalTitle>
                </div>
            }
            body={
                <div className="flex w-[640px] flex-col items-center gap-xl">
                    <div className="flex w-full items-center justify-between gap-xs">
                        <InfoPill
                            label="Quiz Solved"
                            value={`${solved}/${total}`}
                            showLeadingIcon={false}
                            showTrailingIcon={false}
                        />
                        <InfoPill
                            label="Play time"
                            value={playTime}
                            showLeadingIcon={false}
                            showTrailingIcon={false}
                        />
                        <InfoPill
                            label="Score"
                            value={score}
                            showLeadingIcon={false}
                            showTrailingIcon={false}
                        />
                        {rank != null && (
                            <InfoPill
                                type="Highlight"
                                label="Rank"
                                value={rank}
                                showLeadingIcon={false}
                                showTrailingIcon={false}
                            />
                        )}
                    </div>
                    {!passed ? (
                        <p className="text-body-default text-center">
                            {passScore != null &&
                                `Score at least ${passScore} points to pass this stage.`}
                        </p>
                    ) : canAdvance || isCampaignCleared ? (
                        <ProgressSummaryCard
                            type={
                                isCampaignCleared
                                    ? "Campaign complete"
                                    : "Next stage"
                            }
                            title={
                                isCampaignCleared
                                    ? "All Stages Conquered!"
                                    : nextStageTitle
                            }
                            metaValue={
                                isCampaignCleared
                                    ? campaignScore
                                    : nextStageLevel
                            }
                        />
                    ) : (
                        <p className="text-body-default text-center">
                            Stage complete.
                        </p>
                    )}
                </div>
            }
            footer={
                <div className="flex w-[640px] flex-col gap-lg">
                    <Button
                        label={
                            retryFirst
                                ? "TRY AGAIN"
                                : !canAdvance
                                  ? "VIEW LEADERBOARD"
                                  : "NEXT STAGE"
                        }
                        size="large"
                        className="w-full"
                        leadingIcon={
                            retryFirst ? (
                                <ReplayIcon className="size-full" />
                            ) : !canAdvance ? (
                                <TrophyIcon className="size-full" />
                            ) : undefined
                        }
                        showLeadingIcon={retryFirst || !canAdvance}
                        trailingIcon={
                            <ArrowForwardIcon className="size-full" />
                        }
                        showTrailingIcon={!retryFirst && canAdvance}
                        onClick={
                            retryFirst
                                ? onReplay
                                : !canAdvance
                                  ? onLeaderboard
                                  : onNextStage
                        }
                    />
                    <div className="flex gap-lg">
                        {retryFirst ? (
                            <Button
                                label="NEXT STAGE"
                                size="large"
                                className="flex-1"
                                showLeadingIcon={false}
                                trailingIcon={
                                    <ArrowForwardIcon className="size-full" />
                                }
                                disabled
                            />
                        ) : (
                            <Button
                                label="REPLAY"
                                variant="secondary"
                                size="large"
                                className="flex-1"
                                leadingIcon={
                                    <ReplayIcon className="size-full" />
                                }
                                showTrailingIcon={false}
                                onClick={onReplay}
                            />
                        )}
                        <Button
                            label="QUIT TO MENU"
                            variant="secondary"
                            size="large"
                            className="flex-1"
                            leadingIcon={<ExitIcon className="size-full" />}
                            showTrailingIcon={false}
                            onClick={onQuit}
                        />
                    </div>
                </div>
            }
        />
    );
}

export default StageResultModal;
