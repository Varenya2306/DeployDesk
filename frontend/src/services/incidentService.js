import { api } from "./api";

// ==========================================
// INCIDENT SERVICE
// ==========================================

export const incidentService = {

    // Fetch all incidents
    getAll: async () => {
        return await api.get("/incidents");
    },

    // Fetch incident by ID
    getById: async (id) => {
        return await api.get(`/incidents/${id}`);
    },

    // Create a new incident
    create: async (incidentData) => {
        return await api.post("/incidents", incidentData);
    },

    // Update an existing incident
    update: async (id, incidentData) => {
        return await api.put(`/incidents/${id}`, incidentData);
    },

    // Delete an incident
    delete: async (id) => {
        return await api.delete(`/incidents/${id}`);
    }

};