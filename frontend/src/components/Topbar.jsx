
import { useEffect, useRef, useState } from "react";

import {
    Search,
    Bell,
    Menu,
    ChevronDown,
    Sun,
    Moon
} from "lucide-react";

import "./Topbar.css";

// ==========================================
// PAGE CONTENT
// ==========================================

const pageContent = {
    dashboard: {
        title: "Dashboard",
        subtitle: "Your deployment workspace at a glance.",
        description: "Monitor projects, deployments, incidents and system performance.",
        searchPlaceholder: "Search dashboard..."
    },
    projects: {
        title: "Projects",
        subtitle: "Your projects, organized in one place.",
        description: "Create, manage and track all your development projects.",
        searchPlaceholder: "Search projects..."
    },
    deployments: {
        title: "Deployments",
        subtitle: "Stay in control of every release.",
        description: "Monitor deployment status, track releases and manage rollbacks.",
        searchPlaceholder: "Search deployments..."
    },
    incidents: {
        title: "Incident Management",
        subtitle: "Stay ahead of unexpected disruptions.",
        description: "Track, investigate and resolve incidents across your projects.",
        searchPlaceholder: "Search incidents..."
    },
    activities: {
        title: "Activity & Event History",
        subtitle: "Your workspace activity, all in one place.",
        description: "Track project updates, deployment events and incident activity.",
        searchPlaceholder: "Search activities..."
    },
    settings: {
        title: "Settings",
        subtitle: "Configure your workspace.",
        description: "Manage your preferences and application settings.",
        searchPlaceholder: "Search settings..."
    }
};

// ==========================================
// TOPBAR COMPONENT
// ==========================================

function Topbar({
    onMenuClick,
    searchTerm = "",
    onSearchChange,
    theme = "dark",
    onThemeToggle
}) {
    const [currentPage, setCurrentPage] = useState("dashboard");

    const searchInputRef = useRef(null);

    // ==========================================
    // PAGE NAVIGATION
    // ==========================================

    useEffect(() => {
        const updatePage = () => {
            const page = window.location.hash
                .replace("#", "")
                .toLowerCase()
                .split("/")[0];

            setCurrentPage(
                pageContent[page] ? page : "dashboard"
            );
        };

        updatePage();

        window.addEventListener("hashchange", updatePage);

        return () => {
            window.removeEventListener("hashchange", updatePage);
        };
    }, []);

    // ==========================================
    // SEARCH KEYBOARD SHORTCUT
    // ==========================================

    useEffect(() => {
        const handleSearchShortcut = (event) => {
            const activeElement = document.activeElement;

            const isTyping =
                activeElement?.tagName === "INPUT" ||
                activeElement?.tagName === "TEXTAREA" ||
                activeElement?.isContentEditable;

            if (
                event.key === "/" &&
                !event.ctrlKey &&
                !event.metaKey &&
                !event.altKey &&
                !isTyping
            ) {
                event.preventDefault();
                searchInputRef.current?.focus();
            }

            if (event.key === "Escape") {
                searchInputRef.current?.blur();
            }
        };

        window.addEventListener("keydown", handleSearchShortcut);

        return () => {
            window.removeEventListener("keydown", handleSearchShortcut);
        };
    }, []);

    // ==========================================
    // NOTIFICATION NAVIGATION
    // ==========================================

    const openNotifications = () => {
        window.location.hash = "settings/notifications";
    };

    const currentContent = pageContent[currentPage];

    // ==========================================
    // RENDER
    // ==========================================

    return (
        <header className="topbar">

            <div className="topbar-left">

                <button
                    className="menu-button"
                    onClick={onMenuClick}
                    aria-label="Open navigation menu"
                >
                    <Menu size={22} />
                </button>

                <div className="page-heading">
                    <h1>{currentContent.title}</h1>

                    <p className="page-heading-subtitle">
                        {currentContent.subtitle}
                    </p>

                    <span className="page-heading-description">
                        {currentContent.description}
                    </span>
                </div>

            </div>

            <div className="topbar-right">

                {/* DYNAMIC SEARCH */}

                <div className="topbar-search">
                    <Search size={18} />

                    <input
                        ref={searchInputRef}
                        type="search"
                        placeholder={currentContent.searchPlaceholder}
                        value={searchTerm}
                        onChange={(event) =>
                            onSearchChange?.(event.target.value)
                        }
                        aria-label={currentContent.searchPlaceholder}
                    />

                    <span className="search-shortcut">/</span>
                </div>

                {/* THEME TOGGLE */}

                <button
                    className="theme-toggle-button"
                    onClick={onThemeToggle}
                    aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                    title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                >
                    {theme === "dark" ? (
                        <Sun size={19} />
                    ) : (
                        <Moon size={19} />
                    )}
                </button>

                {/* NOTIFICATIONS */}

                <button
                    className="notification-button"
                    onClick={openNotifications}
                    aria-label="Open notification settings"
                    title="Notification Settings"
                >
                    <Bell size={19} />
                    <span className="notification-dot" />
                </button>

                {/* PROFILE */}

                <button
                    className="topbar-profile"
                    aria-label="Admin profile"
                >
                    <div className="topbar-avatar">A</div>

                    <div className="topbar-user-details">
                        <span className="topbar-user-name">
                            Admin
                        </span>

                        <span className="topbar-user-role">
                            Administrator
                        </span>
                    </div>

                    <ChevronDown
                        size={15}
                        className="profile-chevron"
                    />
                </button>

            </div>

        </header>
    );
}

export default Topbar;
