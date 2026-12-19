import { useState, useEffect } from "react";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";

import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import Deployments from "./pages/Deployments";
import Incidents from "./pages/Incidents";
import Activities from "./pages/Activities";
import Settings from "./pages/Settings";

import "./App.css";

function App() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");

    const [theme, setTheme] = useState(() => {
        const savedTheme = localStorage.getItem("deploydesk-theme");
        return savedTheme === "light" ? "light" : "dark";
    });

    const [currentPage, setCurrentPage] = useState("dashboard");

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("deploydesk-theme", theme);
    }, [theme]);

    // ==========================================
    // PAGE NAVIGATION
    // ==========================================

    useEffect(() => {
        const updatePage = () => {
            const page = window.location.hash
                .replace("#", "")
                .toLowerCase()
                .split("/")[0];

            const validPages = [
                "dashboard",
                "projects",
                "deployments",
                "incidents",
                "activities",
                "settings"
            ];

            setCurrentPage(
                validPages.includes(page) ? page : "dashboard"
            );

            setSidebarOpen(false);
        };

        updatePage();

        window.addEventListener("hashchange", updatePage);

        return () => {
            window.removeEventListener("hashchange", updatePage);
        };
    }, []);

    // ==========================================
    // THEME TOGGLE
    // ==========================================

    const toggleTheme = () => {
        setTheme((currentTheme) =>
            currentTheme === "dark" ? "light" : "dark"
        );
    };

    // ==========================================
    // PAGE RENDERING
    // ==========================================

    const renderPage = () => {
        switch (currentPage) {
            case "dashboard":
                return <Dashboard searchTerm={searchTerm} />;

            case "projects":
                return <Projects searchTerm={searchTerm} />;

            case "deployments":
                return <Deployments searchTerm={searchTerm} />;

            case "incidents":
                return <Incidents searchTerm={searchTerm} />;

            case "activities":
                return <Activities searchTerm={searchTerm} />;

            case "settings":
                return (
                    <Settings
                        theme={theme}
                        onThemeToggle={toggleTheme}
                    />
                );

            default:
                return (
                    <div className="dashboard-placeholder">
                        <h2>
                            {currentPage.charAt(0).toUpperCase() +
                                currentPage.slice(1)}
                        </h2>

                        <p>
                            This section is coming soon. We're building
                            something great!
                        </p>
                    </div>
                );
        }
    };

    // ==========================================
    // RENDER
    // ==========================================

    return (
        <div className="app-layout">
            <Sidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            <div className="app-main">
                <Topbar
                    onMenuClick={() => setSidebarOpen(true)}
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    theme={theme}
                    onThemeToggle={toggleTheme}
                />

                <main
                    className="app-content page-enter"
                    key={currentPage}
                >
                    {renderPage()}
                </main>
            </div>
        </div>
    );
}

export default App;