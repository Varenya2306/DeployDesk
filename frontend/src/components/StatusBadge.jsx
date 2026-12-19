
import "./StatusBadge.css";

import {
    CheckCircle2,
    XCircle,
    Clock3,
    RotateCcw,
    AlertCircle,
    Activity,
    CircleDot
} from "lucide-react";

function StatusBadge({ status }) {

    const normalizedStatus = String(status || "unknown")
        .toLowerCase()
        .replace(/[\s_-]+/g, "");

    const statusConfig = {
        successful: {
            label: "Successful",
            className: "success",
            icon: CheckCircle2
        },
        success: {
            label: "Success",
            className: "success",
            icon: CheckCircle2
        },
        deployed: {
            label: "Deployed",
            className: "success",
            icon: CheckCircle2
        },
        failed: {
            label: "Failed",
            className: "failed",
            icon: XCircle
        },
        pending: {
            label: "Pending",
            className: "pending",
            icon: Clock3
        },
        inprogress: {
            label: "In Progress",
            className: "progress",
            icon: Activity
        },
        resolved: {
            label: "Resolved",
            className: "resolved",
            icon: CheckCircle2
        },
        open: {
            label: "Open",
            className: "open",
            icon: AlertCircle
        },
        rolledback: {
            label: "Rolled Back",
            className: "rolled-back",
            icon: RotateCcw
        },
        active: {
            label: "Active",
            className: "success",
            icon: CircleDot
        },
        inactive: {
            label: "Inactive",
            className: "inactive",
            icon: CircleDot
        }
    };

    const config = statusConfig[normalizedStatus] || {
        label: status || "Unknown",
        className: "unknown",
        icon: CircleDot
    };

    const Icon = config.icon;

    return (
        <span className={`status-badge status-${config.className}`}>
            <Icon size={13} strokeWidth={2.2} />
            <span>{config.label}</span>
        </span>
    );
}

export default StatusBadge;
