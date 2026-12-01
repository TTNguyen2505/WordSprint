import { useId } from "react";
import CloseIcon from "@/assets/icons/close.svg?react";
import HelpIcon from "@/assets/icons/help.svg?react";
import Button from "@/components/primitives/Button";
import Modal from "@/components/primitives/Modal";
import ModalTitle from "@/components/primitives/ModalTitle";

const helpSections = [
    {
        title: "Scramble",
        text: "Rearrange the displayed letters to form the correct word. Use the picture as a hint."
    },
    {
        title: "Fill Blank",
        text: "Complete the word by typing the missing letters. Keep spaces and punctuation in place."
    },
    {
        title: "Audio",
        text: "Listen to the pronunciation, then type the word you hear. Audio replays are limited by CEFR level."
    }
];

function HelpModal({ isOpen = true, onClose }) {
    const titleId = useId();

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            aria-labelledby={titleId}
            maxWidth="max-w-[680px]"
            header={
                <ModalTitle
                    id={titleId}
                    className="flex items-center justify-center gap-sm"
                >
                    <HelpIcon className="size-icon-md" aria-hidden="true" />
                    HOW TO PLAY
                </ModalTitle>
            }
            body={
                <div className="flex w-[600px] flex-col gap-lg">
                    <p className="text-body-default text-center text-content-primary">
                        Choose a stage, answer every question, and reach the
                        pass score before the timer expires.
                    </p>
                    <div className="grid grid-cols-3 gap-md">
                        {helpSections.map((section) => (
                            <section
                                key={section.title}
                                className="border-[length:var(--border-width-default)] border-stroke-default bg-surface-canvas p-md"
                            >
                                <h3 className="mb-xs text-heading-sm text-center text-content-primary">
                                    {section.title}
                                </h3>
                                <p className="text-body-sm text-center text-content-primary">
                                    {section.text}
                                </p>
                            </section>
                        ))}
                    </div>
                    <div className="flex flex-col gap-sm border-[length:var(--border-width-default)] border-stroke-default bg-surface-canvas p-md">
                        <p className="text-body-default text-content-primary">
                            <strong>Score:</strong> Each correct answer earns
                            points based on the stage level. Consecutive correct
                            answers increase a streak bonus.
                        </p>
                        <p className="text-body-default text-content-primary">
                            <strong>Progress:</strong> Clearing a stage unlocks
                            the next level. Passing with a faster completion
                            time helps improve your leaderboard rank.
                        </p>
                        <p className="text-body-default text-content-primary">
                            <strong>Controls:</strong> Submit an answer, use
                            Clear to retry, or pause the game when you need a
                            break.
                        </p>
                    </div>
                </div>
            }
            footer={
                <Button
                    label="Close"
                    size="default"
                    variant="secondary"
                    leadingIcon={<CloseIcon className="size-full" />}
                    showTrailingIcon={false}
                    onClick={onClose}
                />
            }
        />
    );
}

export default HelpModal;
