import { api } from "./api";

// ==========================================
// DEPLOYMENT SERVICE
// ==========================================

export const deploymentService = {

// Fetch all deployments
getAll: async () => {
    return await api.get("/deployments");
},

// Fetch deployment by ID
getById: async (id) => {
    return await api.get(`/deployments/${id}`);
},

// Create a new deployment
create: async (deploymentData) => {
    return await api.post("/deployments", deploymentData);
},

// Update an existing deployment
update: async (id, deploymentData) => {
    return await api.put(`/deployments/${id}`, deploymentData);
},

// Delete a deployment
delete: async (id) => {
    return await api.delete(`/deployments/${id}`);
}

};