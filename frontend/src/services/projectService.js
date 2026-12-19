import { api } from "./api";

// ==========================================
// PROJECT SERVICE
// ==========================================

export const projectService = {

    // Fetch all projects
    getAll: async () => {
        return await api.get("/projects");
    },

    // Create a new project
    create: async (projectData) => {
        return await api.post("/projects", projectData);
    },

    // Update an existing project
    update: async (id, projectData) => {
        return await api.put(`/projects/${id}`, projectData);
    },

    // Delete a project
    delete: async (id) => {
        return await api.delete(`/projects/${id}`);
    }

};