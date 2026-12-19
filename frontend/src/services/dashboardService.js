import { api } from "./api";

// ==========================================
// DASHBOARD SERVICE
// ==========================================

export const dashboardService = {

    // Fetch dashboard statistics
    getStats: async () => {
        return await api.get("/dashboard/stats");
    },

    // Fetch recent activities
    getActivities: async () => {
        return await api.get("/activities");
    }

};