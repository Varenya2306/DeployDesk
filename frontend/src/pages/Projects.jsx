import { useState, useEffect } from "react";
import {
    FolderKanban,
    Plus,
    Search,
    Pencil,
    Trash2,
    ExternalLink,
    FolderOpen,
    RefreshCw
} from "lucide-react";

import { projectService } from "../services/projectService";
import Modal from "../components/Modal";
import Button from "../components/Button";
import StatusBadge from "../components/StatusBadge";
import Toast from "../components/Toast";
import StatCard from "../components/StatCard";

import "./Projects.css";

function Projects({ searchTerm: globalSearchTerm = "" }) {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingProject, setEditingProject] = useState(null);

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        repositoryUrl: "",
        status: "Active"
    });

    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState(null);

    // ==========================================
    // FETCH PROJECTS
    // ==========================================

    const fetchProjects = async () => {
        try {
            const response = await projectService.getAll();

            setProjects(
                Array.isArray(response.data) ? response.data : []
            );
        } catch (error) {
            console.error("Projects Error:", error);

            setToast({
                message: error.message || "Unable to load projects.",
                type: "error"
            });
        } finally {
            setLoading(false);
        }
    };

    // ==========================================
    // INITIAL PROJECT FETCH
    // ==========================================

    useEffect(() => {
        let isMounted = true;

        const loadProjects = async () => {
            try {
                const response = await projectService.getAll();

                if (!isMounted) return;

                setProjects(
                    Array.isArray(response.data) ? response.data : []
                );

            } catch (error) {
                if (!isMounted) return;

                console.error("Projects Error:", error);

                setToast({
                    message: error.message || "Unable to load projects.",
                    type: "error"
                });

            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        loadProjects();

        return () => {
            isMounted = false;
        };
    }, []);

    // ==========================================
    // PROJECT STATISTICS
    // ==========================================

    const totalProjects = projects.length;

    const activeProjects = projects.filter(
        (project) => project.status === "Active"
    ).length;

    const archivedProjects = projects.filter(
        (project) => project.status === "Archived"
    ).length;

    // ==========================================
    // GLOBAL SEARCH + LOCAL SEARCH + FILTER
    // ==========================================

    const filteredProjects = projects.filter((project) => {
        const globalQuery = globalSearchTerm.trim().toLowerCase();
        const localQuery = searchTerm.trim().toLowerCase();

        const projectName = (project.name || "").toLowerCase();
        const projectDescription = (
            project.description || ""
        ).toLowerCase();
        const repositoryUrl = (
            project.repositoryUrl || ""
        ).toLowerCase();

        const matchesGlobalSearch =
            !globalQuery ||
            projectName.includes(globalQuery) ||
            projectDescription.includes(globalQuery) ||
            repositoryUrl.includes(globalQuery);

        const matchesLocalSearch =
            !localQuery ||
            projectName.includes(localQuery) ||
            projectDescription.includes(localQuery) ||
            repositoryUrl.includes(localQuery);

        const matchesStatus =
            statusFilter === "All" ||
            project.status === statusFilter;

        return (
            matchesGlobalSearch &&
            matchesLocalSearch &&
            matchesStatus
        );
    });

    const hasActiveSearch =
        Boolean(globalSearchTerm.trim()) ||
        Boolean(searchTerm.trim());

    // ==========================================
    // OPEN CREATE MODAL
    // ==========================================

    const openCreateModal = () => {
        setEditingProject(null);

        setFormData({
            name: "",
            description: "",
            repositoryUrl: "",
            status: "Active"
        });

        setModalOpen(true);
    };

    // ==========================================
    // OPEN EDIT MODAL
    // ==========================================

    const openEditModal = (project) => {
        setEditingProject(project);

        setFormData({
            name: project.name || "",
            description: project.description || "",
            repositoryUrl: project.repositoryUrl || "",
            status: project.status || "Active"
        });

        setModalOpen(true);
    };

    // ==========================================
    // FORM INPUT HANDLING
    // ==========================================

    const handleInputChange = (event) => {
        const { name, value } = event.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));
    };

    // ==========================================
    // CREATE / UPDATE PROJECT
    // ==========================================

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!formData.name.trim()) {
            setToast({
                message: "Project name is required.",
                type: "error"
            });
            return;
        }

        setSaving(true);

        try {
            const projectData = {
                ...formData,
                name: formData.name.trim()
            };

            if (editingProject) {
                await projectService.update(
                    editingProject._id,
                    projectData
                );

                setToast({
                    message: "Project updated successfully!",
                    type: "success"
                });
            } else {
                await projectService.create(projectData);

                setToast({
                    message: "Project created successfully!",
                    type: "success"
                });
            }

            setModalOpen(false);
            await fetchProjects();

        } catch (error) {
            setToast({
                message: error.message || "Unable to save project.",
                type: "error"
            });
        } finally {
            setSaving(false);
        }
    };

    // ==========================================
    // DELETE PROJECT
    // ==========================================

    const handleDelete = async (project) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${project.name}"?`
        );

        if (!confirmed) return;

        try {
            await projectService.delete(project._id);

            setToast({
                message: "Project deleted successfully!",
                type: "success"
            });

            await fetchProjects();

        } catch (error) {
            setToast({
                message: error.message || "Unable to delete project.",
                type: "error"
            });
        }
    };

    // ==========================================
    // RENDER
    // ==========================================

    return (
        <div className="projects-page">

            {/* PAGE HEADER */}

            <div className="projects-header">
                <div>
                    <span className="projects-eyebrow">
                        WORKSPACE
                    </span>

                    <h1>Projects</h1>

                    <p>
                        Manage and monitor all your development projects.
                    </p>
                </div>

                <Button
                    variant="primary"
                    icon={<Plus size={18} />}
                    onClick={openCreateModal}
                >
                    New Project
                </Button>
            </div>

            {/* PROJECT STATISTICS */}

            <div className="projects-summary">

                <StatCard
                    title="Total Projects"
                    value={totalProjects}
                    icon={<FolderKanban size={21} />}
                    color="purple"
                    description="All workspace projects"
                />

                <StatCard
                    title="Active Projects"
                    value={activeProjects}
                    icon={<FolderOpen size={21} />}
                    color="green"
                    description="Currently active projects"
                />

                <StatCard
                    title="Archived Projects"
                    value={archivedProjects}
                    icon={<FolderKanban size={21} />}
                    color="blue"
                    description="Archived projects"
                />

            </div>

            {/* PROJECT LIST */}

            <section className="projects-container">

                <div className="projects-toolbar">

                    <div className="projects-toolbar-title">
                        <h3>All Projects</h3>
                        <span>{filteredProjects.length} projects</span>
                    </div>

                    <div className="projects-controls">

                        <div className="projects-search">
                            <Search size={17} />

                            <input
                                type="text"
                                placeholder="Search projects..."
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
                            className="projects-filter"
                        >
                            <option value="All">All Status</option>
                            <option value="Active">Active</option>
                            <option value="Archived">Archived</option>
                        </select>

                        <button
                            className="projects-refresh"
                            onClick={() => {
                                setLoading(true);
                                fetchProjects();
                            }}
                            title="Refresh projects"
                        >
                            <RefreshCw size={17} />
                        </button>

                    </div>

                </div>

                {/* TABLE */}

                {loading ? (
                    <div className="projects-loading">
                        <RefreshCw
                            className="projects-spinner"
                            size={25}
                        />
                        <p>Loading projects...</p>
                    </div>

                ) : filteredProjects.length === 0 ? (

                    <div className="projects-empty">
                        <div className="projects-empty-icon">
                            <FolderOpen size={30} />
                        </div>

                        <h3>
                            {hasActiveSearch || statusFilter !== "All"
                                ? "No matching projects"
                                : "No projects yet"}
                        </h3>

                        <p>
                            {hasActiveSearch || statusFilter !== "All"
                                ? "Try changing your search or filters."
                                : "Create your first project to get started."}
                        </p>

                        {!hasActiveSearch && statusFilter === "All" && (
                            <Button
                                variant="primary"
                                onClick={openCreateModal}
                            >
                                <Plus size={17} />
                                Create Project
                            </Button>
                        )}
                    </div>

                ) : (

                    <div className="projects-table-wrapper">

                        <table className="projects-table">

                            <thead>
                                <tr>
                                    <th>PROJECT</th>
                                    <th>DESCRIPTION</th>
                                    <th>STATUS</th>
                                    <th>REPOSITORY</th>
                                    <th>CREATED</th>
                                    <th>ACTIONS</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredProjects.map((project) => (

                                    <tr key={project._id}>

                                        <td>
                                            <div className="project-name-cell">
                                                <div className="project-avatar">
                                                    <FolderKanban size={18} />
                                                </div>

                                                <span>{project.name}</span>
                                            </div>
                                        </td>

                                        <td>
                                            <span className="project-description">
                                                {project.description || "No description"}
                                            </span>
                                        </td>

                                        <td>
                                            <StatusBadge status={project.status} />
                                        </td>

                                        <td>
                                            {project.repositoryUrl ? (
                                                <a
                                                    href={project.repositoryUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="project-repository"
                                                >
                                                    View Repository
                                                    <ExternalLink size={13} />
                                                </a>
                                            ) : (
                                                <span className="project-muted">
                                                    Not linked
                                                </span>
                                            )}
                                        </td>

                                        <td>
                                            <span className="project-date">
                                                {project.createdAt
                                                    ? new Date(
                                                        project.createdAt
                                                    ).toLocaleDateString("en-IN")
                                                    : "—"}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="project-actions">

                                                <button
                                                    className="project-action edit"
                                                    title="Edit project"
                                                    onClick={() =>
                                                        openEditModal(project)
                                                    }
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    className="project-action delete"
                                                    title="Delete project"
                                                    onClick={() =>
                                                        handleDelete(project)
                                                    }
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

            </section>

            {/* CREATE / EDIT MODAL */}

            <Modal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                title={editingProject ? "Edit Project" : "Create New Project"}
                description={
                    editingProject
                        ? "Update your project information."
                        : "Add a new project to your workspace."
                }
                size="medium"
            >

                <form
                    className="project-form"
                    onSubmit={handleSubmit}
                >

                    <div className="project-form-group">
                        <label htmlFor="project-name">
                            Project Name <span>*</span>
                        </label>

                        <input
                            id="project-name"
                            type="text"
                            name="name"
                            placeholder="Enter project name"
                            value={formData.name}
                            onChange={handleInputChange}
                            required
                            maxLength={100}
                        />
                    </div>

                    <div className="project-form-group">
                        <label htmlFor="project-description">
                            Description
                        </label>

                        <textarea
                            id="project-description"
                            name="description"
                            placeholder="Describe your project..."
                            value={formData.description}
                            onChange={handleInputChange}
                            rows={4}
                        />
                    </div>

                    <div className="project-form-group">
                        <label htmlFor="project-repository">
                            Repository URL
                        </label>

                        <input
                            id="project-repository"
                            type="url"
                            name="repositoryUrl"
                            placeholder="https://github.com/username/project"
                            value={formData.repositoryUrl}
                            onChange={handleInputChange}
                        />
                    </div>

                    <div className="project-form-group">
                        <label htmlFor="project-status">
                            Project Status
                        </label>

                        <select
                            id="project-status"
                            name="status"
                            value={formData.status}
                            onChange={handleInputChange}
                        >
                            <option value="Active">Active</option>
                            <option value="Archived">Archived</option>
                        </select>
                    </div>

                    <div className="project-form-actions">

                        <Button
                            variant="secondary"
                            type="button"
                            onClick={() => setModalOpen(false)}
                            disabled={saving}
                        >
                            Cancel
                        </Button>

                        <Button
                            variant="primary"
                            type="submit"
                            loading={saving}
                            disabled={saving}
                        >
                            {editingProject
                                ? "Save Changes"
                                : "Create Project"}
                        </Button>

                    </div>

                </form>

            </Modal>

            {/* TOAST NOTIFICATION */}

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

export default Projects;