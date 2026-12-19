const Project = require("../models/Project");
const Deployment = require("../models/Deployment");
const Incident = require("../models/Incident");

// ==========================================
// GET DASHBOARD STATISTICS
// ==========================================

const getDashboardStats = async (req, res) => {
    try {
        // Project statistics
        const totalProjects = await Project.countDocuments();

        const activeProjects = await Project.countDocuments({
            status: "Active"
        });

        // Deployment statistics
        const totalDeployments = await Deployment.countDocuments();

        const successfulDeployments = await Deployment.countDocuments({
            status: "Successful"
        });

        const failedDeployments = await Deployment.countDocuments({
            status: "Failed"
        });

        const pendingDeployments = await Deployment.countDocuments({
            status: "Pending"
        });

        const rolledBackDeployments = await Deployment.countDocuments({
            status: "Rolled Back"
        });

        // Incident statistics
        const totalIncidents = await Incident.countDocuments();

        const openIncidents = await Incident.countDocuments({
            status: "Open"
        });

        const inProgressIncidents = await Incident.countDocuments({
            status: "In Progress"
        });

        const resolvedIncidents = await Incident.countDocuments({
            status: "Resolved"
        });

        // Send dashboard statistics
        res.status(200).json({
            success: true,
            data: {
                projects: {
                    total: totalProjects,
                    active: activeProjects
                },

                deployments: {
                    total: totalDeployments,
                    successful: successfulDeployments,
                    failed: failedDeployments,
                    pending: pendingDeployments,
                    rolledBack: rolledBackDeployments
                },

                incidents: {
                    total: totalIncidents,
                    open: openIncidents,
                    inProgress: inProgressIncidents,
                    resolved: resolvedIncidents
                }
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard statistics",
            error: error.message
        });
    }
};

module.exports = {
    getDashboardStats
};