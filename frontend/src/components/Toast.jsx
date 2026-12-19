
import { useEffect } from "react";

import {
    CheckCircle2,
    XCircle,
    AlertTriangle,
    Info,
    X
} from "lucide-react";

import "./Toast.css";

function Toast({
    message,
    type = "success",
    onClose,
    duration = 3500
}) {

    useEffect(() => {

        if (!message || duration <= 0) return;

        const timer = setTimeout(() => {
            onClose?.();
        }, duration);

        return () => clearTimeout(timer);

    }, [message, duration, onClose]);


    const icons = {
        success: CheckCircle2,
        error: XCircle,
        warning: AlertTriangle,
        info: Info
    };

    const Icon = icons[type] || Info;


    if (!message) {
        return null;
    }


    return (
        <div
            className={`toast toast-${type}`}
            role="status"
            aria-live="polite"
        >

            <div className="toast-icon">
                <Icon size={20} />
            </div>

            <div className="toast-content">
                <p>{message}</p>
            </div>

            <button
                type="button"
                className="toast-close"
                onClick={onClose}
                aria-label="Close notification"
            >
                <X size={17} />
            </button>

        </div>
    );
}

export default Toast;
