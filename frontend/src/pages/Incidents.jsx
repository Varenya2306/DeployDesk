import { useEffect, useMemo, useState, useCallback } from "react";

import {
    AlertTriangle,
    Plus,
    Search,
    RefreshCw,
    Pencil,
    Trash2,
    CheckCircle2,
    Clock,
    ShieldAlert,
    Activity
} from "lucide-react";

import { incidentService } from "../services/incidentService";
import { projectService } from "../services/projectService";

import Button from "../components/Button";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";
import Toast from "../components/Toast";
import EmptyState from "../components/EmptyState";
import StatCard from "../components/StatCard";

import "./Incidents.css";

const initialForm = {
    title: "",
    description: "",
    project: "",
    severity: "Medium",
    status: "Open",
    assignedTo: "Unassigned"
};

function Incidents({ searchTerm: globalSearchTerm = "" }) {
    const [incidents, setIncidents] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [severityFilter, setSeverityFilter] = useState("All");

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingIncident, setEditingIncident] = useState(null);
    const [formData, setFormData] = useState({ ...initialForm });

    const [toast, setToast] = useState(null);

    // FETCH INCIDENTS AND PROJECTS

    const fetchData = useCallback(async (isActive = () => true) => {
        try {
            const [incidentResponse, projectResponse] = await Promise.all([
                incidentService.getAll(),
                projectService.getAll()
            ]);

            if (!isActive()) return;

            setIncidents(incidentResponse.data || []);
            setProjects(projectResponse.data || []);
            setError("");
        } catch (err) {
            if (!isActive()) return;

            setError(err.message || "Failed to load incidents.");
        } finally {
            if (isActive()) {
                setLoading(false);
            }
        }
    }, []);

    // INITIAL DATA LOAD

    useEffect(() => {
        let isActive = true;

        Promise.resolve().then(() => {
            if (isActive) {
                fetchData(() => isActive);
            }
        });

        return () => {
            isActive = false;
        };
    }, [fetchData]);

    // REFRESH

    const handleRefresh = async () => {
        setLoading(true);
        await fetchData();
    };

    // INCIDENT STATISTICS

    const stats = useMemo(() => ({
        total: incidents.length,

        open: incidents.filter(
            item => item.status === "Open"
        ).length,

        inProgress: incidents.filter(
            item => item.status === "In Progress"
        ).length,

        resolved: incidents.filter(
            item => item.status === "Resolved"
        ).length,

        critical: incidents.filter(
            item => item.severity === "Critical"
        ).length

    }), [incidents]);

    // GLOBAL SEARCH + LOCAL SEARCH + FILTERS

    const filteredIncidents = useMemo(() => {
        return incidents.filter(incident => {
            const projectName =
                incident.project?.name || "Unknown Project";

            const globalQuery = globalSearchTerm.trim().toLowerCase();
            const localQuery = searchTerm.trim().toLowerCase();

            const searchableText = [
                incident.title || "",
                incident.description || "",
                projectName,
                incident.assignedTo || "",
                incident.status || "",
                incident.severity || ""
            ].join(" ").toLowerCase();

            const matchesGlobalSearch =
                !globalQuery ||
                searchableText.includes(globalQuery);

            const matchesLocalSearch =
                !localQuery ||
                searchableText.includes(localQuery);

            const matchesStatus =
                statusFilter === "All" ||
                incident.status === statusFilter;

            const matchesSeverity =
                severityFilter === "All" ||
                incident.severity === severityFilter;

            return (
                matchesGlobalSearch &&
                matchesLocalSearch &&
                matchesStatus &&
                matchesSeverity
            );
        });
    }, [
        incidents,
        globalSearchTerm,
        searchTerm,
        statusFilter,
        severityFilter
    ]);

    // CHECK ACTIVE SEARCH

    const hasActiveSearch =
        Boolean(globalSearchTerm.trim()) ||
        Boolean(searchTerm.trim());

    // FORM HANDLING

    const handleInputChange = (event) => {
        const { name, value } = event.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const openCreateModal = () => {
        setEditingIncident(null);
        setFormData({ ...initialForm });
        setIsModalOpen(true);
    };

    const openEditModal = (incident) => {
        setEditingIncident(incident);

        setFormData({
            title: incident.title || "",
            description: incident.description || "",
            project: incident.project?._id || "",
            severity: incident.severity || "Medium",
            status: incident.status || "Open",
            assignedTo: incident.assignedTo || "Unassigned"
        });

        setIsModalOpen(true);
    };

    const closeModal = () => {
        if (saving) return;

        setIsModalOpen(false);
        setEditingIncident(null);
        setFormData({ ...initialForm });
    };

    // CREATE / UPDATE INCIDENT

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (
            !formData.title.trim() ||
            !formData.description.trim() ||
            !formData.project
        ) {
            setToast({
                message: "Please complete all required fields.",
                type: "warning"
            });
            return;
        }

        try {
            setSaving(true);

            const incidentData = {
                ...formData,
                title: formData.title.trim(),
                description: formData.description.trim(),
                assignedTo: formData.assignedTo.trim() || "Unassigned"
            };

            if (editingIncident) {
                await incidentService.update(
                    editingIncident._id,
                    incidentData
                );

                setToast({
                    message: "Incident updated successfully!",
                    type: "success"
                });
            } else {
                await incidentService.create(incidentData);

                setToast({
                    message: "Incident created successfully!",
                    type: "success"
                });
            }

            setIsModalOpen(false);
            setEditingIncident(null);
            setFormData({ ...initialForm });

            await fetchData();

        } catch (err) {
            setToast({
                message: err.message || "Failed to save incident.",
                type: "error"
            });
        } finally {
            setSaving(false);
        }
    };

    // DELETE INCIDENT

    const handleDelete = async (incident) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${incident.title}"?`
        );

        if (!confirmed) return;

        try {
            await incidentService.delete(incident._id);

            setToast({
                message: "Incident deleted successfully!",
                type: "success"
            });

            await fetchData();
        } catch (err) {
            setToast({
                message: err.message || "Failed to delete incident.",
                type: "error"
            });
        }
    };

    // DATE FORMATTING

    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    // RENDER

    return (
        <div className="incidents-page">

            {/* STATISTICS */}

            <div className="incident-stats">

                <StatCard
                    title="Total Incidents"
                    value={stats.total}
                    icon={<Activity size={21} />}
                    color="purple"
                    description="All reported incidents"
                />

                <StatCard
                    title="Open"
                    value={stats.open}
                    icon={<AlertTriangle size={21} />}
                    color="red"
                    description="Awaiting investigation"
                />

                <StatCard
                    title="In Progress"
                    value={stats.inProgress}
                    icon={<Clock size={21} />}
                    color="orange"
                    description="Currently being handled"
                />

                <StatCard
                    title="Resolved"
                    value={stats.resolved}
                    icon={<CheckCircle2 size={21} />}
                    color="green"
                    description="Successfully resolved"
                />

                <StatCard
                    title="Critical"
                    value={stats.critical}
                    icon={<ShieldAlert size={21} />}
                    color="red"
                    description="Critical severity incidents"
                />

            </div>

            {/* TOOLBAR */}

            <div className="incident-toolbar">

                <div className="incident-toolbar-heading">
                    <h2>All Incidents</h2>
                    <p>Track, investigate and resolve application incidents.</p>
                </div>

                <Button
                    icon={<Plus />}
                    onClick={openCreateModal}
                    disabled={projects.length === 0}
                >
                    New Incident
                </Button>

            </div>

            {/* FILTERS */}

            <div className="incident-filters">

                <div className="incident-search">
                    <Search size={18} />

                    <input
                        type="search"
                        placeholder="Search incidents..."
                        value={searchTerm}
                        onChange={(event) =>
                            setSearchTerm(event.target.value)
                        }
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(event) =>
                        setStatusFilter(event.target.value)
                    }
                    aria-label="Filter by incident status"
                >
                    <option value="All">All Statuses</option>
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                </select>

                <select
                    value={severityFilter}
                    onChange={(event) =>
                        setSeverityFilter(event.target.value)
                    }
                    aria-label="Filter by incident severity"
                >
                    <option value="All">All Severities</option>
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                </select>

                <Button
                    variant="secondary"
                    icon={<RefreshCw />}
                    onClick={handleRefresh}
                    loading={loading}
                >
                    Refresh
                </Button>

            </div>

            {/* ERROR */}

            {error && (
                <div className="incident-error">
                    <p>{error}</p>

                    <Button
                        variant="secondary"
                        onClick={handleRefresh}
                    >
                        Try Again
                    </Button>
                </div>
            )}

            {/* INCIDENT TABLE */}

            <div className="incident-table-card">

                {loading ? (
                    <div className="incident-loading">
                        <RefreshCw
                            className="incident-loader"
                            size={25}
                        />
                        <p>Loading incidents...</p>
                    </div>

                ) : filteredIncidents.length === 0 ? (
                    <EmptyState
                        icon={<AlertTriangle size={30} />}

                        title={
                            incidents.length === 0
                                ? "No incidents yet"
                                : hasActiveSearch
                                    ? "No matching incidents"
                                    : "No incidents match these filters"
                        }

                        description={
                            incidents.length === 0
                                ? "Create an incident to start tracking application issues."
                                : hasActiveSearch
                                    ? "Try changing your search term or filters."
                                    : "Try adjusting the selected status or severity filters."
                        }

                        actionLabel={
                            incidents.length === 0
                                ? "Create Incident"
                                : undefined
                        }

                        onAction={openCreateModal}

                        search={
                            incidents.length > 0 && hasActiveSearch
                        }
                    />

                ) : (
                    <div className="incident-table-wrapper">

                        <table className="incident-table">

                            <thead>
                                <tr>
                                    <th>INCIDENT</th>
                                    <th>PROJECT</th>
                                    <th>SEVERITY</th>
                                    <th>STATUS</th>
                                    <th>ASSIGNED TO</th>
                                    <th>CREATED</th>
                                    <th>RESOLVED</th>
                                    <th>ACTIONS</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredIncidents.map(incident => (
                                    <tr key={incident._id}>

                                        <td>
                                            <div className="incident-title-cell">
                                                <strong>{incident.title}</strong>
                                                <span>{incident.description}</span>
                                            </div>
                                        </td>

                                        <td>
                                            {incident.project?.name ||
                                                "Unknown Project"}
                                        </td>

                                        <td>
                                            <span
                                                className={`incident-severity severity-${incident.severity?.toLowerCase()}`}
                                            >
                                                <span className="severity-dot" />
                                                {incident.severity}
                                            </span>
                                        </td>

                                        <td>
                                            <StatusBadge status={incident.status} />
                                        </td>

                                        <td>
                                            {incident.assignedTo || "Unassigned"}
                                        </td>

                                        <td>
                                            {formatDate(incident.createdAt)}
                                        </td>

                                        <td>
                                            {formatDate(incident.resolvedAt)}
                                        </td>

                                        <td>
                                            <div className="incident-actions">

                                                <button
                                                    className="incident-action edit"
                                                    onClick={() =>
                                                        openEditModal(incident)
                                                    }
                                                    title="Edit incident"
                                                    aria-label="Edit incident"
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    className="incident-action delete"
                                                    onClick={() =>
                                                        handleDelete(incident)
                                                    }
                                                    title="Delete incident"
                                                    aria-label="Delete incident"
                                                >
                                                    <Trash2 size={16} />
                                                </button>

                                            </div>
                                        </td>

                                    </tr>
                                ))}
                            </tbody>

                        </table>

                    </div>
                )}

            </div>

            {/* CREATE / EDIT MODAL */}

            <Modal
                isOpen={isModalOpen}
                onClose={closeModal}
                title={
                    editingIncident
                        ? "Edit Incident"
                        : "Create New Incident"
                }
                description={
                    editingIncident
                        ? "Update the incident details and status."
                        : "Report and assign a new application incident."
                }
            >

                <form
                    className="incident-form"
                    onSubmit={handleSubmit}
                >

                    <div className="incident-form-group">
                        <label htmlFor="title">Incident Title *</label>

                        <input
                            id="title"
                            name="title"
                            type="text"
                            placeholder="e.g. API connection failure"
                            value={formData.title}
                            onChange={handleInputChange}
                            required
                        />
                    </div>

                    <div className="incident-form-group">
                        <label htmlFor="description">Description *</label>

                        <textarea
                            id="description"
                            name="description"
                            rows="4"
                            placeholder="Describe the incident..."
                            value={formData.description}
                            onChange={handleInputChange}
                            required
                        />
                    </div>

                    <div className="incident-form-group">
                        <label htmlFor="project">Project *</label>

                        <select
                            id="project"
                            name="project"
                            value={formData.project}
                            onChange={handleInputChange}
                            required
                        >
                            <option value="">Select a project</option>

                            {projects.map(project => (
                                <option
                                    key={project._id}
                                    value={project._id}
                                >
                                    {project.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="incident-form-row">

                        <div className="incident-form-group">
                            <label htmlFor="severity">Severity *</label>

                            <select
                                id="severity"
                                name="severity"
                                value={formData.severity}
                                onChange={handleInputChange}
                                required
                            >
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                                <option value="Critical">Critical</option>
                            </select>
                        </div>

                        <div className="incident-form-group">
                            <label htmlFor="status">Status *</label>

                            <select
                                id="status"
                                name="status"
                                value={formData.status}
                                onChange={handleInputChange}
                                required
                            >
                                <option value="Open">Open</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Resolved">Resolved</option>
                            </select>
                        </div>

                    </div>

                    <div className="incident-form-group">
                        <label htmlFor="assignedTo">Assigned To</label>

                        <input
                            id="assignedTo"
                            name="assignedTo"
                            type="text"
                            placeholder="Enter assignee name"
                            value={formData.assignedTo}
                            onChange={handleInputChange}
                        />
                    </div>

                    <div className="incident-form-actions">

                        <Button
                            variant="secondary"
                            onClick={closeModal}
                            disabled={saving}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            loading={saving}
                        >
                            {editingIncident
                                ? "Save Changes"
                                : "Create Incident"}
                        </Button>

                    </div>

                </form>

            </Modal>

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

export default Incidents;