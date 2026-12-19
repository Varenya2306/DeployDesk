import { isValidElement } from "react";
import { Loader2 } from "lucide-react";

import "./Button.css";

function Button({
children,
variant = "primary",
size = "medium",
icon,
loading = false,
disabled = false,
onClick,
type = "button",
className = ""
}) {

const renderIcon = () => {
    if (!icon) return null;

    if (isValidElement(icon)) {
        return icon;
    }

    const IconComponent = icon;

    return <IconComponent size={17} />;
};

return (
    <button
        type={type}
        className={`app-button button-${variant} button-${size} ${className}`}
        onClick={onClick}
        disabled={disabled || loading}
    >

        {loading ? (
            <Loader2 className="button-spinner" size={17} />
        ) : (
            renderIcon()
        )}

        <span>
            {loading ? "Please wait..." : children}
        </span>

    </button>
);

}

export default Button;