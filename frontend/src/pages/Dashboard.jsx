
import { useState, useEffect } from "react";

import {
    FolderKanban,
    Rocket,
    CheckCircle2,
    XCircle,
    Clock,
    AlertTriangle,
    Activity,
    RefreshCw
} from "lucide-react";

import { dashboardService } from "../services/dashboardService";

import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";

import "./Dashboard.css";


function Dashboard({ searchTerm = "" }) {

    // STATE

    const [stats, setStats] = useState(null);
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");


    // FETCH DASHBOARD DATA

    const loadDashboardData = async () => {

        try {

            const [statsResponse, activityResponse] = await Promise.all([
                dashboardService.getStats(),
                dashboardService.getActivities()
            ]);

            setStats(statsResponse.data);

            const activityData = activityResponse.data;

            setActivities(
                Array.isArray(activityData)
                    ? activityData
                    : activityData?.activities || []
            );

            setError("");

        } catch (err) {

            console.error("Dashboard Error:", err);

            setError(
                err.message || "Unable to load dashboard."
            );

        } finally {

            setLoading(false);

        }

    };


    // INITIAL LOAD

    useEffect(() => {

        let isMounted = true;

        const initializeDashboard = async () => {

            try {

                const [statsResponse, activityResponse] = await Promise.all([
                    dashboardService.getStats(),
                    dashboardService.getActivities()
                ]);

                if (!isMounted) return;

                setStats(statsResponse.data);

                const activityData = activityResponse.data;

                setActivities(
                    Array.isArray(activityData)
                        ? activityData
                        : activityData?.activities || []
                );

            } catch (err) {

                if (!isMounted) return;

                console.error("Dashboard Error:", err);

                setError(
                    err.message || "Unable to load dashboard."
                );

            } finally {

                if (isMounted) {
                    setLoading(false);
                }

            }

        };

        initializeDashboard();

        return () => {
            isMounted = false;
        };

    }, []);


    // REFRESH

    const handleRefresh = async () => {

        setLoading(true);
        setError("");

        await loadDashboardData();

    };


    // FILTER ACTIVITIES USING GLOBAL SEARCH

    const normalizedSearchTerm = searchTerm.trim().toLowerCase();

    const filteredActivities = activities.filter((activity) => {

        const searchableText = [
            activity.action || "",
            activity.message || "",
            activity.description || "",
            activity.entityType || "",
            activity.status || "",
            activity.performedBy || ""
        ].join(" ").toLowerCase();

        return searchableText.includes(normalizedSearchTerm);

    });


    // LOADING SCREEN

    if (loading) {

        return (
            <div className="dashboard-loading">

                <RefreshCw
                    size={28}
                    className="loading-spinner"
                />

                <p>Loading your dashboard...</p>

            </div>
        );

    }


    // ERROR SCREEN

    if (error) {

        return (
            <div className="dashboard-error">

                <AlertTriangle size={32} />

                <h3>Something went wrong</h3>

                <p>{error}</p>

                <button onClick={handleRefresh}>
                    Try Again
                </button>

            </div>
        );

    }


    // STATISTICS

    const projectStats = stats?.projects || {};
    const deploymentStats = stats?.deployments || {};
    const incidentStats = stats?.incidents || {};


    // MAIN DASHBOARD

    return (

        <div className="dashboard-page">

            {/* PROJECT TITLE */}

            <div className="dashboard-heading">

                <div>
                    <span className="welcome-label">
                        OVERVIEW
                    </span>

                    <h2>DeployDesk</h2>

                    <p className="dashboard-tagline">
                        Streamlining Deployments. Simplifying Incident
                        Management. Empowering Developers.
                    </p>

                    <p>
                        Here's what's happening across your projects.
                    </p>
                </div>

                <button
                    className="refresh-button"
                    onClick={handleRefresh}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>

            </div>


            {/* PROJECTS */}

            <section className="dashboard-section">

                <div className="section-heading">
                    <FolderKanban size={19} />
                    <h3>Project Overview</h3>
                </div>

                <div className="stats-grid">

                    <StatCard
                        title="Total Projects"
                        value={projectStats.total || 0}
                        icon={<FolderKanban size={21} />}
                        color="purple"
                        description="Projects tracked"
                    />

                    <StatCard
                        title="Active Projects"
                        value={projectStats.active || 0}
                        icon={<CheckCircle2 size={21} />}
                        color="green"
                        description="Currently active"
                    />

                </div>

            </section>


            {/* DEPLOYMENTS */}

            <section className="dashboard-section">

                <div className="section-heading">
                    <Rocket size={19} />
                    <h3>Deployment Overview</h3>
                </div>

                <div className="stats-grid">

                    <StatCard
                        title="Total Deployments"
                        value={deploymentStats.total || 0}
                        icon={<Rocket size={21} />}
                        color="blue"
                        description="All deployments"
                    />

                    <StatCard
                        title="Successful"
                        value={deploymentStats.successful || 0}
                        icon={<CheckCircle2 size={21} />}
                        color="green"
                        description="Successful deployments"
                    />

                    <StatCard
                        title="Failed"
                        value={deploymentStats.failed || 0}
                        icon={<XCircle size={21} />}
                        color="red"
                        description="Failed deployments"
                    />

                    <StatCard
                        title="Pending"
                        value={deploymentStats.pending || 0}
                        icon={<Clock size={21} />}
                        color="orange"
                        description="Awaiting deployment"
                    />

                </div>

            </section>


            {/* INCIDENTS */}

            <section className="dashboard-section">

                <div className="section-heading">
                    <AlertTriangle size={19} />
                    <h3>Incident Overview</h3>
                </div>

                <div className="stats-grid">

                    <StatCard
                        title="Total Incidents"
                        value={incidentStats.total || 0}
                        icon={<AlertTriangle size={21} />}
                        color="orange"
                        description="Recorded incidents"
                    />

                    <StatCard
                        title="Open Incidents"
                        value={incidentStats.open || 0}
                        icon={<AlertTriangle size={21} />}
                        color="red"
                        description="Require attention"
                    />

                    <StatCard
                        title="In Progress"
                        value={incidentStats.inProgress || 0}
                        icon={<Clock size={21} />}
                        color="blue"
                        description="Being investigated"
                    />

                    <StatCard
                        title="Resolved"
                        value={incidentStats.resolved || 0}
                        icon={<CheckCircle2 size={21} />}
                        color="green"
                        description="Successfully resolved"
                    />

                </div>

            </section>


            {/* RECENT ACTIVITY */}

            <section className="dashboard-section activity-section">

                <div className="section-heading">
                    <Activity size={19} />
                    <h3>Recent Activity</h3>
                </div>

                {filteredActivities.length === 0 ? (

                    <div className="activity-empty">
                        <Activity size={28} />

                        <p>
                            {normalizedSearchTerm
                                ? "No activities match your search."
                                : "No recent activity available."}
                        </p>
                    </div>

                ) : (

                    <div className="activity-list">

                        {filteredActivities.slice(0, 6).map((activity, index) => (

                            <div
                                className="activity-item"
                                key={activity._id || index}
                            >

                                <div className="activity-icon">
                                    <Activity size={17} />
                                </div>

                                <div className="activity-details">

                                    <h4>
                                        {activity.action ||
                                            activity.message ||
                                            "Activity recorded"}
                                    </h4>

                                    <p>
                                        {activity.description ||
                                            activity.entityType ||
                                            "System activity"}
                                    </p>

                                </div>

                                {activity.status && (
                                    <StatusBadge
                                        status={activity.status}
                                    />
                                )}

                            </div>

                        ))}

                    </div>

                )}

            </section>

        </div>

    );

}

export default Dashboard;
