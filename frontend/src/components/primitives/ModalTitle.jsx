import { extendTailwindMerge } from "tailwind-merge";

const mergeModalTitleClasses = extendTailwindMerge({
    extend: {
        classGroups: {
            "font-size": ["text-heading-xl"]
        }
    }
});

function ModalTitle({ title = "TITLE", children, as = "h2", id, className }) {
    const Content = children ?? title;
    const Tag = as;

    return (
        <Tag
            id={id}
            className={mergeModalTitleClasses(
                "text-heading-xl w-full text-center text-content-primary",
                className
            )}
        >
            {Content}
        </Tag>
    );
}

export default ModalTitle;
