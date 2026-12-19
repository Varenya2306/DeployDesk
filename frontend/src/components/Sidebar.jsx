
import { useEffect, useState } from "react";
import "./Sidebar.css";

import {
    LayoutDashboard,
    FolderKanban,
    Rocket,
    AlertTriangle,
    Activity,
    Settings,
    Cloud,
    ChevronRight,
    X
} from "lucide-react";


function Sidebar({ isOpen = false, onClose }) {

    const [activePage, setActivePage] = useState(
        window.location.hash.replace("#", "") || "dashboard"
    );


    // UPDATE ACTIVE NAVIGATION

    useEffect(() => {

        const updateActivePage = () => {
            const page = window.location.hash.replace("#", "");
            setActivePage(page || "dashboard");
        };

        window.addEventListener("hashchange", updateActivePage);

        return () => {
            window.removeEventListener("hashchange", updateActivePage);
        };

    }, []);


    // NAVIGATION ITEMS

    const navigationItems = [
        {
            name: "Dashboard",
            path: "dashboard",
            icon: LayoutDashboard
        },
        {
            name: "Projects",
            path: "projects",
            icon: FolderKanban
        },
        {
            name: "Deployments",
            path: "deployments",
            icon: Rocket
        },
        {
            name: "Incidents",
            path: "incidents",
            icon: AlertTriangle
        },
        {
            name: "Activity Log",
            path: "activities",
            icon: Activity
        }
    ];


    // CLOSE MOBILE SIDEBAR

    const handleNavigation = () => {
        if (onClose) {
            onClose();
        }
    };


    return (

        <>

            {/* MOBILE BACKDROP */}

            <div
                className={`sidebar-backdrop ${isOpen ? "show" : ""}`}
                onClick={handleNavigation}
                aria-hidden="true"
            />


            {/* SIDEBAR */}

            <aside
                className={`sidebar ${isOpen ? "sidebar-open" : ""}`}
                aria-label="Main navigation"
            >


                {/* BRAND */}

                <div className="sidebar-brand">

                    <div className="brand-icon">
                        <Cloud size={24} strokeWidth={2.2} />
                    </div>

                    <div className="brand-details">

                        <h2>DeployDesk</h2>

                        <span>Cloud Management</span>

                        <p className="brand-tagline">
                            Streamlining Deployments.
                            Simplifying Incident Management.
                            Empowering Developers.
                        </p>

                    </div>

                    <button
                        className="sidebar-close"
                        onClick={handleNavigation}
                        aria-label="Close navigation"
                    >
                        <X size={20} />
                    </button>

                </div>


                {/* WORKSPACE NAVIGATION */}

                <div className="sidebar-section">

                    <p className="sidebar-heading">
                        WORKSPACE
                    </p>

                    <nav className="sidebar-nav">

                        {navigationItems.map((item) => {

                            const Icon = item.icon;

                            const isActive = activePage === item.path;

                            return (

                                <a
                                    key={item.path}
                                    href={`#${item.path}`}
                                    className={`nav-item ${isActive ? "active" : ""}`}
                                    onClick={handleNavigation}
                                    aria-current={isActive ? "page" : undefined}
                                >

                                    <Icon
                                        size={19}
                                        strokeWidth={isActive ? 2.3 : 1.8}
                                    />

                                    <span>{item.name}</span>

                                    {isActive && (
                                        <ChevronRight
                                            size={16}
                                            className="nav-arrow"
                                        />
                                    )}

                                </a>

                            );

                        })}

                    </nav>

                </div>


                {/* BOTTOM SECTION */}

                <div className="sidebar-bottom">

                    <a
                        href="#settings"
                        className={`nav-item ${activePage === "settings" ? "active" : ""}`}
                        onClick={handleNavigation}
                    >
                        <Settings size={19} />
                        <span>Settings</span>
                    </a>


                    {/* ADMIN PROFILE */}

                    <div className="sidebar-profile">

                        <div className="profile-avatar">
                            A
                        </div>

                        <div className="profile-details">
                            <h4>Admin</h4>
                            <span>Workspace Owner</span>
                        </div>

                        <div className="profile-status" />

                    </div>


                    {/* SIDEBAR FOOTER */}

                    <div className="sidebar-footer">
                        <span>DeployDesk</span>
                        <span>v1.0.0</span>
                    </div>

                </div>

            </aside>

        </>

    );

}

export default Sidebar;
