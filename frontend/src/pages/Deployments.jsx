import { useEffect, useMemo, useState, useCallback } from "react";

import {
    Rocket,
    Plus,
    Search,
    RefreshCw,
    Pencil,
    Trash2,
    CheckCircle2,
    XCircle,
    Clock,
    RotateCcw
} from "lucide-react";

import { deploymentService } from "../services/deploymentService";
import { projectService } from "../services/projectService";

import Button from "../components/Button";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";
import Toast from "../components/Toast";
import EmptyState from "../components/EmptyState";
import StatCard from "../components/StatCard";

import "./Deployments.css";

const initialForm = {
    project: "",
    version: "",
    environment: "Development",
    status: "Pending",
    deployedBy: "Admin"
};

function Deployments({ searchTerm: globalSearchTerm = "" }) {
    const [deployments, setDeployments] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [environmentFilter, setEnvironmentFilter] = useState("All");

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingDeployment, setEditingDeployment] = useState(null);
    const [formData, setFormData] = useState(initialForm);

    const [toast, setToast] = useState(null);

    // FETCH DEPLOYMENTS AND PROJECTS

    const fetchData = useCallback(async (isActive = () => true) => {
        try {
            const [deploymentResponse, projectResponse] =
                await Promise.all([
                    deploymentService.getAll(),
                    projectService.getAll()
                ]);

            if (!isActive()) return;

            setDeployments(deploymentResponse.data || []);
            setProjects(projectResponse.data || []);
            setError("");

        } catch (err) {
            if (!isActive()) return;

            setError(err.message || "Failed to load deployments.");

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

    // REFRESH DATA

    const handleRefresh = async () => {
        setLoading(true);
        await fetchData();
    };

    // STATISTICS

    const stats = useMemo(() => ({
        total: deployments.length,

        successful: deployments.filter(
            item => item.status === "Successful"
        ).length,

        failed: deployments.filter(
            item => item.status === "Failed"
        ).length,

        pending: deployments.filter(
            item => item.status === "Pending"
        ).length,

        rolledBack: deployments.filter(
            item => item.status === "Rolled Back"
        ).length

    }), [deployments]);

    // GLOBAL SEARCH + LOCAL SEARCH + FILTER

    const filteredDeployments = useMemo(() => {
        return deployments.filter(deployment => {
            const projectName =
                deployment.project?.name || "Unknown Project";

            const globalQuery = globalSearchTerm.trim().toLowerCase();
            const localQuery = searchTerm.trim().toLowerCase();

            const searchableText = [
                projectName,
                deployment.version || "",
                deployment.environment || "",
                deployment.status || "",
                deployment.deployedBy || ""
            ].join(" ").toLowerCase();

            const matchesGlobalSearch =
                !globalQuery ||
                searchableText.includes(globalQuery);

            const matchesLocalSearch =
                !localQuery ||
                searchableText.includes(localQuery);

            const matchesStatus =
                statusFilter === "All" ||
                deployment.status === statusFilter;

            const matchesEnvironment =
                environmentFilter === "All" ||
                deployment.environment === environmentFilter;

            return (
                matchesGlobalSearch &&
                matchesLocalSearch &&
                matchesStatus &&
                matchesEnvironment
            );
        });
    }, [
        deployments,
        globalSearchTerm,
        searchTerm,
        statusFilter,
        environmentFilter
    ]);

    // CHECK WHETHER SEARCH IS ACTIVE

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
        setEditingDeployment(null);
        setFormData({ ...initialForm });
        setIsModalOpen(true);
    };

    const openEditModal = (deployment) => {
        setEditingDeployment(deployment);

        setFormData({
            project: deployment.project?._id || "",
            version: deployment.version || "",
            environment: deployment.environment || "Development",
            status: deployment.status || "Pending",
            deployedBy: deployment.deployedBy || "Admin"
        });

        setIsModalOpen(true);
    };

    const closeModal = () => {
        if (saving) return;

        setIsModalOpen(false);
        setEditingDeployment(null);
        setFormData({ ...initialForm });
    };

    // CREATE / UPDATE DEPLOYMENT

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!formData.project || !formData.version.trim()) {
            setToast({
                message: "Please select a project and enter a version.",
                type: "warning"
            });

            return;
        }

        try {
            setSaving(true);

            const deploymentData = {
                ...formData,
                version: formData.version.trim(),
                deployedBy: formData.deployedBy.trim() || "Admin"
            };

            if (editingDeployment) {
                await deploymentService.update(
                    editingDeployment._id,
                    deploymentData
                );

                setToast({
                    message: "Deployment updated successfully!",
                    type: "success"
                });

            } else {
                await deploymentService.create(deploymentData);

                setToast({
                    message: "Deployment created successfully!",
                    type: "success"
                });
            }

            setIsModalOpen(false);
            setEditingDeployment(null);
            setFormData({ ...initialForm });

            await fetchData();

        } catch (err) {
            setToast({
                message: err.message || "Something went wrong.",
                type: "error"
            });

        } finally {
            setSaving(false);
        }
    };

    // DELETE DEPLOYMENT

    const handleDelete = async (deployment) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete deployment ${deployment.version}?`
        );

        if (!confirmed) return;

        try {
            await deploymentService.delete(deployment._id);

            setToast({
                message: "Deployment deleted successfully!",
                type: "success"
            });

            await fetchData();

        } catch (err) {
            setToast({
                message: err.message || "Failed to delete deployment.",
                type: "error"
            });
        }
    };

    // FORMAT DATE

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
        <div className="deployments-page">

            {/* STATISTICS - SHARED DASHBOARD STAT CARDS */}

            <div className="deployment-stats">

                <StatCard
                    title="Total Deployments"
                    value={stats.total}
                    icon={<Rocket size={21} />}
                    color="purple"
                    description="All deployments"
                />

                <StatCard
                    title="Successful"
                    value={stats.successful}
                    icon={<CheckCircle2 size={21} />}
                    color="green"
                    description="Successful deployments"
                />

                <StatCard
                    title="Failed"
                    value={stats.failed}
                    icon={<XCircle size={21} />}
                    color="red"
                    description="Failed deployments"
                />

                <StatCard
                    title="Pending"
                    value={stats.pending}
                    icon={<Clock size={21} />}
                    color="orange"
                    description="Awaiting deployment"
                />

                <StatCard
                    title="Rolled Back"
                    value={stats.rolledBack}
                    icon={<RotateCcw size={21} />}
                    color="blue"
                    description="Rolled back deployments"
                />

            </div>

            {/* TOOLBAR */}

            <div className="deployment-toolbar">

                <div className="deployment-toolbar-heading">
                    <h2>All Deployments</h2>
                    <p>Manage and monitor your application releases.</p>
                </div>

                <Button
                    icon={<Plus />}
                    onClick={openCreateModal}
                    disabled={projects.length === 0}
                >
                    New Deployment
                </Button>

            </div>

            {/* FILTERS */}

            <div className="deployment-filters">

                <div className="deployment-search">
                    <Search size={18} />

                    <input
                        type="search"
                        placeholder="Search deployments..."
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
                    aria-label="Filter by deployment status"
                >
                    <option value="All">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Successful">Successful</option>
                    <option value="Failed">Failed</option>
                    <option value="Rolled Back">Rolled Back</option>
                </select>

                <select
                    value={environmentFilter}
                    onChange={(event) =>
                        setEnvironmentFilter(event.target.value)
                    }
                    aria-label="Filter by environment"
                >
                    <option value="All">All Environments</option>
                    <option value="Development">Development</option>
                    <option value="Testing">Testing</option>
                    <option value="Staging">Staging</option>
                    <option value="Production">Production</option>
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
                <div className="deployment-error">
                    <p>{error}</p>

                    <Button
                        variant="secondary"
                        onClick={handleRefresh}
                    >
                        Try Again
                    </Button>
                </div>
            )}

            {/* DEPLOYMENT TABLE */}

            <div className="deployment-table-card">

                {loading ? (
                    <div className="deployment-loading">
                        <RefreshCw
                            className="deployment-loader"
                            size={25}
                        />
                        <p>Loading deployments...</p>
                    </div>

                ) : filteredDeployments.length === 0 ? (
                    <EmptyState
                        icon={<Rocket size={30} />}

                        title={
                            deployments.length === 0
                                ? "No deployments yet"
                                : hasActiveSearch
                                    ? "No matching deployments"
                                    : "No deployments match these filters"
                        }

                        description={
                            deployments.length === 0
                                ? "Create your first deployment to start tracking releases."
                                : hasActiveSearch
                                    ? "Try changing your search term or filters."
                                    : "Try adjusting the selected status or environment filters."
                        }

                        actionLabel={
                            deployments.length === 0
                                ? "Create Deployment"
                                : undefined
                        }

                        onAction={openCreateModal}

                        search={
                            deployments.length > 0 && hasActiveSearch
                        }
                    />

                ) : (
                    <div className="deployment-table-wrapper">

                        <table className="deployment-table">

                            <thead>
                                <tr>
                                    <th>PROJECT</th>
                                    <th>VERSION</th>
                                    <th>ENVIRONMENT</th>
                                    <th>STATUS</th>
                                    <th>DEPLOYED BY</th>
                                    <th>DEPLOYMENT DATE</th>
                                    <th>ACTIONS</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredDeployments.map(deployment => (
                                    <tr key={deployment._id}>

                                        <td>
                                            <div className="deployment-project-cell">
                                                <div className="deployment-project-icon">
                                                    <Rocket size={16} />
                                                </div>

                                                <span>
                                                    {deployment.project?.name ||
                                                        "Unknown Project"}
                                                </span>
                                            </div>
                                        </td>

                                        <td>
                                            <span className="deployment-version">
                                                {deployment.version}
                                            </span>
                                        </td>

                                        <td>
                                            <span className="deployment-environment">
                                                {deployment.environment}
                                            </span>
                                        </td>

                                        <td>
                                            <StatusBadge
                                                status={deployment.status}
                                            />
                                        </td>

                                        <td>
                                            {deployment.deployedBy || "Admin"}
                                        </td>

                                        <td>
                                            {formatDate(deployment.deploymentDate)}
                                        </td>

                                        <td>
                                            <div className="deployment-actions">

                                                <button
                                                    className="deployment-action edit"
                                                    onClick={() =>
                                                        openEditModal(deployment)
                                                    }
                                                    title="Edit deployment"
                                                    aria-label="Edit deployment"
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    className="deployment-action delete"
                                                    onClick={() =>
                                                        handleDelete(deployment)
                                                    }
                                                    title="Delete deployment"
                                                    aria-label="Delete deployment"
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
                    editingDeployment
                        ? "Edit Deployment"
                        : "Create New Deployment"
                }
                description={
                    editingDeployment
                        ? "Update your deployment information."
                        : "Configure a new application deployment."
                }
            >

                <form
                    className="deployment-form"
                    onSubmit={handleSubmit}
                >

                    <div className="deployment-form-group">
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

                    <div className="deployment-form-group">
                        <label htmlFor="version">Version *</label>

                        <input
                            id="version"
                            name="version"
                            type="text"
                            placeholder="e.g. v1.0.0"
                            value={formData.version}
                            onChange={handleInputChange}
                            required
                        />
                    </div>

                    <div className="deployment-form-group">
                        <label htmlFor="environment">Environment *</label>

                        <select
                            id="environment"
                            name="environment"
                            value={formData.environment}
                            onChange={handleInputChange}
                            required
                        >
                            <option value="Development">Development</option>
                            <option value="Testing">Testing</option>
                            <option value="Staging">Staging</option>
                            <option value="Production">Production</option>
                        </select>
                    </div>

                    <div className="deployment-form-group">
                        <label htmlFor="status">Deployment Status</label>

                        <select
                            id="status"
                            name="status"
                            value={formData.status}
                            onChange={handleInputChange}
                        >
                            <option value="Pending">Pending</option>
                            <option value="Successful">Successful</option>
                            <option value="Failed">Failed</option>
                            <option value="Rolled Back">Rolled Back</option>
                        </select>
                    </div>

                    <div className="deployment-form-group">
                        <label htmlFor="deployedBy">Deployed By</label>

                        <input
                            id="deployedBy"
                            name="deployedBy"
                            type="text"
                            placeholder="Admin"
                            value={formData.deployedBy}
                            onChange={handleInputChange}
                        />
                    </div>

                    <div className="deployment-form-actions">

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
                            {editingDeployment
                                ? "Save Changes"
                                : "Create Deployment"}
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

export default Deployments;