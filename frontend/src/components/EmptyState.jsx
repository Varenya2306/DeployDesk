import { isValidElement } from "react";

import {
    FolderOpen,
    Plus,
    Search
} from "lucide-react";

import Button from "./Button";
import "./EmptyState.css";

function EmptyState({
    title = "Nothing here yet",
    description = "There are no records to display.",
    icon = FolderOpen,
    actionLabel,
    onAction,
    search = false
}) {
    const DisplayIcon = search ? Search : icon;

    const renderIcon = () => {
        if (isValidElement(DisplayIcon)) {
            return DisplayIcon;
        }

        const IconComponent = DisplayIcon;

        return <IconComponent size={32} strokeWidth={1.7} />;
    };

    return (
        <div className="empty-state">

            {/* ICON */}
            <div className="empty-state-icon">
                {renderIcon()}
            </div>

            {/* TEXT */}
            <div className="empty-state-content">
                <h3>{title}</h3>
                <p>{description}</p>
            </div>

            {/* ACTION BUTTON */}
            {actionLabel && onAction && (
                <Button
                    icon={Plus}
                    onClick={onAction}
                    size="medium"
                >
                    {actionLabel}
                </Button>
            )}

        </div>
    );
}

export default EmptyState;