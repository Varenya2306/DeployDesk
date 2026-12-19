import { useState } from "react";

import {
    User,
    Palette,
    Bell,
    Building2,
    Info,
    Moon,
    Sun,
    Save,
    CheckCircle2
} from "lucide-react";

import Button from "../components/Button";
import Toast from "../components/Toast";

import "./Settings.css";

// ==========================================
// LOAD SAVED SETTINGS
// ==========================================

function getSavedSettings() {
    try {
        return JSON.parse(
            localStorage.getItem("deploydesk-settings") || "{}"
        );
    } catch {
        return {};
    }
}

function Settings({ theme = "dark", onThemeToggle }) {
    const [savedSettings] = useState(getSavedSettings);

    const [workspaceName, setWorkspaceName] = useState(
        () => savedSettings.workspaceName || "DeployDesk Workspace"
    );

    const [workspaceDescription, setWorkspaceDescription] = useState(
        () =>
            savedSettings.workspaceDescription ||
            "Manage projects, deployments and incidents in one place."
    );

    const [notifications, setNotifications] = useState(() => ({
        deployments: savedSettings.notifications?.deployments ?? true,
        incidents: savedSettings.notifications?.incidents ?? true,
        activities: savedSettings.notifications?.activities ?? false
    }));

    const [toast, setToast] = useState(null);

    // ==========================================
    // DETECT NOTIFICATIONS VIEW
    // ==========================================

    const isNotificationsView =
        window.location.hash.toLowerCase() ===
        "#settings/notifications";

    // ==========================================
    // NOTIFICATION HANDLER
    // ==========================================

    const handleNotificationChange = (key) => {
        setNotifications((current) => ({
            ...current,
            [key]: !current[key]
        }));
    };

    // ==========================================
    // SAVE SETTINGS
    // ==========================================

    const handleSave = () => {
        localStorage.setItem(
            "deploydesk-settings",
            JSON.stringify({
                workspaceName,
                workspaceDescription,
                notifications
            })
        );

        setToast({
            message: "Settings saved successfully!",
            type: "success"
        });
    };

    // ==========================================
    // NOTIFICATION CARD
    // ==========================================

    const notificationCard = (
        <section
            className="settings-card"
            id="notification-settings"
        >
            <div className="settings-card-heading">
                <div className="settings-icon">
                    <Bell size={20} />
                </div>

                <div>
                    <h2>Notifications</h2>
                    <p>
                        Choose which updates you want to receive.
                    </p>
                </div>
            </div>

            {[
                {
                    key: "deployments",
                    title: "Deployment Updates",
                    description: "Receive deployment status updates."
                },
                {
                    key: "incidents",
                    title: "Incident Alerts",
                    description: "Receive notifications about incidents."
                },
                {
                    key: "activities",
                    title: "Activity Updates",
                    description: "Receive general workspace activity updates."
                }
            ].map((item) => (
                <div
                    className="settings-toggle-row"
                    key={item.key}
                >
                    <div>
                        <h3>{item.title}</h3>
                        <p>{item.description}</p>
                    </div>

                    <button
                        type="button"
                        className={`settings-toggle ${
                            notifications[item.key] ? "active" : ""
                        }`}
                        onClick={() =>
                            handleNotificationChange(item.key)
                        }
                        aria-label={`Toggle ${item.title}`}
                        aria-pressed={notifications[item.key]}
                    >
                        <span />
                    </button>
                </div>
            ))}
        </section>
    );

    // ==========================================
    // RENDER
    // ==========================================

    return (
        <div className="settings-page">

            {/* PAGE HEADING */}

            <div className="settings-heading">
                <div>
                    <span className="settings-eyebrow">
                        PREFERENCES
                    </span>

                    <h1>
                        {isNotificationsView
                            ? "Notifications"
                            : "Settings"}
                    </h1>

                    <p>
                        {isNotificationsView
                            ? "Manage your notification preferences."
                            : "Manage your workspace and application preferences."}
                    </p>
                </div>

                <Button icon={Save} onClick={handleSave}>
                    Save Changes
                </Button>
            </div>

            {/* =====================================
                DEDICATED NOTIFICATIONS VIEW
            ===================================== */}

            {isNotificationsView ? (

                <div className="settings-layout">
                    {notificationCard}
                </div>

            ) : (

                /* =================================
                   COMPLETE SETTINGS VIEW
                ================================= */

                <div className="settings-layout">

                    {/* PROFILE INFORMATION */}

                    <section className="settings-card">
                        <div className="settings-card-heading">
                            <div className="settings-icon">
                                <User size={20} />
                            </div>

                            <div>
                                <h2>Profile Information</h2>
                                <p>Your administrator account information.</p>
                            </div>
                        </div>

                        <div className="settings-profile">
                            <div className="settings-avatar">A</div>

                            <div>
                                <h3>Administrator</h3>
                                <span>Workspace Admin</span>
                            </div>
                        </div>

                        <div className="settings-info-row">
                            <span>Account role</span>
                            <strong>Administrator</strong>
                        </div>

                        <div className="settings-info-row">
                            <span>Account type</span>
                            <strong>Admin</strong>
                        </div>
                    </section>

                    {/* APPEARANCE */}

                    <section className="settings-card">
                        <div className="settings-card-heading">
                            <div className="settings-icon">
                                <Palette size={20} />
                            </div>

                            <div>
                                <h2>Appearance</h2>
                                <p>Customize how DeployDesk looks.</p>
                            </div>
                        </div>

                        <div className="settings-theme-options">

                            <button
                                type="button"
                                className={`settings-theme-option ${
                                    theme === "dark" ? "selected" : ""
                                }`}
                                onClick={() => {
                                    if (theme !== "dark" && onThemeToggle) {
                                        onThemeToggle();
                                    }
                                }}
                            >
                                <Moon size={22} />

                                <span>Dark Mode</span>

                                {theme === "dark" && (
                                    <CheckCircle2 size={18} />
                                )}
                            </button>

                            <button
                                type="button"
                                className={`settings-theme-option ${
                                    theme === "light" ? "selected" : ""
                                }`}
                                onClick={() => {
                                    if (theme !== "light" && onThemeToggle) {
                                        onThemeToggle();
                                    }
                                }}
                            >
                                <Sun size={22} />

                                <span>Light Mode</span>

                                {theme === "light" && (
                                    <CheckCircle2 size={18} />
                                )}
                            </button>

                        </div>
                    </section>

                    {/* WORKSPACE SETTINGS */}

                    <section className="settings-card">
                        <div className="settings-card-heading">
                            <div className="settings-icon">
                                <Building2 size={20} />
                            </div>

                            <div>
                                <h2>Workspace Settings</h2>
                                <p>Update your workspace details.</p>
                            </div>
                        </div>

                        <div className="settings-form-group">
                            <label htmlFor="workspaceName">
                                Workspace Name
                            </label>

                            <input
                                id="workspaceName"
                                type="text"
                                value={workspaceName}
                                onChange={(event) =>
                                    setWorkspaceName(event.target.value)
                                }
                                placeholder="Enter workspace name"
                            />
                        </div>

                        <div className="settings-form-group">
                            <label htmlFor="workspaceDescription">
                                Workspace Description
                            </label>

                            <textarea
                                id="workspaceDescription"
                                value={workspaceDescription}
                                onChange={(event) =>
                                    setWorkspaceDescription(event.target.value)
                                }
                                placeholder="Describe your workspace"
                                rows={3}
                            />
                        </div>
                    </section>

                    {/* NOTIFICATION SETTINGS */}

                    {notificationCard}

                    {/* ABOUT DEPLOYDESK */}

                    <section className="settings-card settings-about-card">
                        <div className="settings-card-heading">
                            <div className="settings-icon">
                                <Info size={20} />
                            </div>

                            <div>
                                <h2>About DeployDesk</h2>
                                <p>Application information.</p>
                            </div>
                        </div>

                        <div className="settings-info-row">
                            <span>Application</span>
                            <strong>DeployDesk</strong>
                        </div>

                        <div className="settings-info-row">
                            <span>Version</span>
                            <strong>1.0.0</strong>
                        </div>

                        <div className="settings-info-row">
                            <span>Platform</span>
                            <strong>MERN Stack</strong>
                        </div>
                    </section>

                </div>
            )}

            {/* TOAST */}

            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}

        </div>
    );
}

export default Settings;