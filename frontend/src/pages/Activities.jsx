import { useCallback, useEffect, useMemo, useState } from "react";

import {
    Activity,
    FolderKanban,
    Rocket,
    AlertTriangle,
    Plus,
    Pencil,
    Trash2,
    CheckCircle2,
    Search,
    RefreshCw,
    Clock,
    User
} from "lucide-react";

import { dashboardService } from "../services/dashboardService";

import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import Skeleton, { SkeletonCard } from "../components/Skeleton";
import StatusBadge from "../components/StatusBadge";
import Toast from "../components/Toast";
import StatCard from "../components/StatCard";

import "./Activities.css";

function Activities({ searchTerm: globalSearchTerm = "" }) {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [entityFilter, setEntityFilter] = useState("All");
    const [toast, setToast] = useState(null);

    // FETCH ACTIVITIES

    const fetchActivities = useCallback(async (showLoading = true) => {
        if (showLoading) {
            setLoading(true);
        } else {
            setRefreshing(true);
        }

        setError("");

        try {
            const response = await dashboardService.getActivities();

            setActivities(
                Array.isArray(response.data) ? response.data : []
            );
        } catch (err) {
            setError(err.message || "Failed to load activities.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    // INITIAL DATA LOAD

    useEffect(() => {
        let isActive = true;

        Promise.resolve().then(() => {
            if (isActive) {
                fetchActivities();
            }
        });

        return () => {
            isActive = false;
        };
    }, [fetchActivities]);

    // ACTIVITY STATISTICS

    const stats = useMemo(() => ({
        total: activities.length,

        projects: activities.filter(
            (item) => item.entityType === "Project"
        ).length,

        deployments: activities.filter(
            (item) => item.entityType === "Deployment"
        ).length,

        incidents: activities.filter(
            (item) => item.entityType === "Incident"
        ).length

    }), [activities]);

    // GLOBAL SEARCH + LOCAL SEARCH + ENTITY FILTER

    const filteredActivities = useMemo(() => {
        const globalQuery = globalSearchTerm.trim().toLowerCase();
        const localQuery = searchTerm.trim().toLowerCase();

        return activities.filter((item) => {
            const searchableText = [
                item.action || "",
                item.description || "",
                item.entityType || "",
                item.performedBy || ""
            ].join(" ").toLowerCase();

            const matchesGlobalSearch =
                !globalQuery ||
                searchableText.includes(globalQuery);

            const matchesLocalSearch =
                !localQuery ||
                searchableText.includes(localQuery);

            const matchesEntity =
                entityFilter === "All" ||
                item.entityType === entityFilter;

            return (
                matchesGlobalSearch &&
                matchesLocalSearch &&
                matchesEntity
            );
        });
    }, [
        activities,
        globalSearchTerm,
        searchTerm,
        entityFilter
    ]);

    // CHECK ACTIVE SEARCH

    const hasActiveSearch =
        Boolean(globalSearchTerm.trim()) ||
        Boolean(searchTerm.trim());

    const hasActiveFilter = entityFilter !== "All";

    // ENTITY ICON

    const getEntityIcon = (entityType) => {
        switch (entityType) {
            case "Project":
                return FolderKanban;
            case "Deployment":
                return Rocket;
            case "Incident":
                return AlertTriangle;
            default:
                return Activity;
        }
    };

    // ACTION ICON

    const getActionIcon = (action) => {
        switch (action?.toLowerCase()) {
            case "created":
                return Plus;
            case "updated":
                return Pencil;
            case "deleted":
                return Trash2;
            case "resolved":
                return CheckCircle2;
            default:
                return Activity;
        }
    };

    // ACTION STYLE

    const getActionClass = (action) => {
        switch (action?.toLowerCase()) {
            case "created":
                return "activity-action-created";
            case "updated":
                return "activity-action-updated";
            case "deleted":
                return "activity-action-deleted";
            case "resolved":
                return "activity-action-resolved";
            default:
                return "activity-action-default";
        }
    };

    // DATE FORMATTING

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    // REFRESH ACTIVITIES

    const handleRefresh = async () => {
        await fetchActivities(false);

        setToast({
            type: "success",
            message: "Activity history refreshed."
        });
    };

    // RENDER

    return (
        <div className="activities-page">

            {/* PAGE HEADER */}

            <div className="activities-header">
                <div>
                    <div className="activities-eyebrow">
                        <Activity size={15} />
                        SYSTEM HISTORY
                    </div>

                    <h1>Activity History</h1>

                    <p>
                        Track everything happening across your
                        DeployDesk workspace.
                    </p>
                </div>

                <Button
                    variant="secondary"
                    icon={RefreshCw}
                    loading={refreshing}
                    onClick={handleRefresh}
                >
                    Refresh
                </Button>
            </div>

            {/* STATISTICS */}

            <div className="activity-stats-grid">

                <SkeletonCard loading={loading}>
                    <StatCard
                        title="Total Activities"
                        value={stats.total}
                        icon={<Activity size={21} />}
                        color="purple"
                        description="All workspace events"
                    />
                </SkeletonCard>

                <SkeletonCard loading={loading}>
                    <StatCard
                        title="Project Activities"
                        value={stats.projects}
                        icon={<FolderKanban size={21} />}
                        color="blue"
                        description="Project-related events"
                    />
                </SkeletonCard>

                <SkeletonCard loading={loading}>
                    <StatCard
                        title="Deployment Activities"
                        value={stats.deployments}
                        icon={<Rocket size={21} />}
                        color="green"
                        description="Deployment-related events"
                    />
                </SkeletonCard>

                <SkeletonCard loading={loading}>
                    <StatCard
                        title="Incident Activities"
                        value={stats.incidents}
                        icon={<AlertTriangle size={21} />}
                        color="red"
                        description="Incident-related events"
                    />
                </SkeletonCard>

            </div>

            {/* ACTIVITY HISTORY */}

            <section className="activity-history-card">

                <div className="activity-section-header">
                    <div>
                        <h2>Recent Activity</h2>
                        <p>
                            A chronological record of workspace events.
                        </p>
                    </div>

                    <span className="activity-count">
                        {filteredActivities.length} records
                    </span>
                </div>

                {/* SEARCH AND FILTER */}

                <div className="activity-toolbar">

                    <div className="activity-search">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search activities..."
                            value={searchTerm}
                            onChange={(event) =>
                                setSearchTerm(event.target.value)
                            }
                        />
                    </div>

                    <select
                        value={entityFilter}
                        onChange={(event) =>
                            setEntityFilter(event.target.value)
                        }
                        aria-label="Filter by activity type"
                    >
                        <option value="All">All Activities</option>
                        <option value="Project">Projects</option>
                        <option value="Deployment">Deployments</option>
                        <option value="Incident">Incidents</option>
                    </select>

                </div>

                {/* ERROR */}

                {error && (
                    <div className="activity-error">
                        {error}

                        <Button
                            variant="secondary"
                            size="small"
                            onClick={() => fetchActivities()}
                        >
                            Retry
                        </Button>
                    </div>
                )}

                {/* LOADING */}

                {loading ? (
                    <div className="activity-loading">
                        <Skeleton rows={5} />
                    </div>

                ) : filteredActivities.length === 0 ? (

                    /* EMPTY STATE */

                    <EmptyState
                        icon={<Activity size={30} />}

                        title={
                            activities.length === 0
                                ? "No activities yet"
                                : hasActiveSearch || hasActiveFilter
                                    ? "No matching activities"
                                    : "No activities found"
                        }

                        description={
                            activities.length === 0
                                ? "Activities will appear here as you use DeployDesk."
                                : hasActiveSearch || hasActiveFilter
                                    ? "Try changing your search term or activity filters."
                                    : "There are currently no activities to display."
                        }

                        search={
                            activities.length > 0 &&
                            (hasActiveSearch || hasActiveFilter)
                        }
                    />

                ) : (

                    /* ACTIVITY TIMELINE */

                    <div className="activity-timeline">

                        {filteredActivities.map((item) => {
                            const EntityIcon = getEntityIcon(
                                item.entityType
                            );

                            const ActionIcon = getActionIcon(
                                item.action
                            );

                            return (
                                <div
                                    className="activity-timeline-item"
                                    key={item._id}
                                >
                                    <div className="activity-timeline-icon">
                                        <EntityIcon size={19} />
                                    </div>

                                    <div className="activity-timeline-content">

                                        <div className="activity-item-top">

                                            <div className="activity-item-title">

                                                <span
                                                    className={`activity-action ${getActionClass(item.action)}`}
                                                >
                                                    <ActionIcon size={14} />
                                                    {item.action}
                                                </span>

                                                <StatusBadge
                                                    status={item.entityType}
                                                />

                                            </div>

                                            <span className="activity-date">
                                                <Clock size={13} />
                                                {formatDate(item.createdAt)}
                                            </span>

                                        </div>

                                        <p className="activity-description">
                                            {item.description}
                                        </p>

                                        <div className="activity-performer">
                                            <User size={14} />

                                            <span>
                                                {item.performedBy || "Admin"}
                                            </span>
                                        </div>

                                    </div>
                                </div>
                            );
                        })}

                    </div>
                )}

            </section>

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

export default Activities;