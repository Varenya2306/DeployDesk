const Deployment = require("../models/Deployment");
const Project = require("../models/Project");
const { createActivity } = require("./activityController");

// Safely record activity without interrupting deployment operations.
const recordActivity = async (action, description, deploymentId) => {
    try {
        await createActivity(
            action,
            description,
            "Deployment",
            deploymentId
        );
    } catch (error) {
        console.error("Deployment activity logging failed:", error.message);
    }
};

// CREATE DEPLOYMENT
const createDeployment = async (req, res) => {
    try {
        const {
            project,
            version,
            environment,
            status,
            deployedBy
        } = req.body;

        if (!project || !version?.trim() || !environment) {
            return res.status(400).json({
                success: false,
                message: "Project, version and environment are required."
            });
        }

        const existingProject = await Project.findById(project);

        if (!existingProject) {
            return res.status(404).json({
                success: false,
                message: "Associated project not found."
            });
        }

        const deployment = await Deployment.create({
            project,
            version: version.trim(),
            environment,
            status,
            deployedBy
        });

        await recordActivity(
            "Created",
            `Deployment ${deployment.version} was created for project "${existingProject.name}" in ${deployment.environment}.`,
            deployment._id
        );

        return res.status(201).json({
            success: true,
            message: "Deployment created successfully.",
            data: deployment
        });

    } catch (error) {
        console.error("Create deployment error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to create deployment."
        });
    }
};

// GET ALL DEPLOYMENTS
const getDeployments = async (req, res) => {
    try {
        const deployments = await Deployment.find()
            .populate("project", "name")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: deployments.length,
            data: deployments
        });

    } catch (error) {
        console.error("Get deployments error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch deployments."
        });
    }
};

// GET DEPLOYMENT BY ID
const getDeploymentById = async (req, res) => {
    try {
        const deployment = await Deployment.findById(req.params.id)
            .populate("project", "name");

        if (!deployment) {
            return res.status(404).json({
                success: false,
                message: "Deployment not found."
            });
        }

        return res.status(200).json({
            success: true,
            data: deployment
        });

    } catch (error) {
        console.error("Get deployment error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch deployment."
        });
    }
};

// UPDATE DEPLOYMENT
const updateDeployment = async (req, res) => {
    try {
        const deployment = await Deployment.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        ).populate("project", "name");

        if (!deployment) {
            return res.status(404).json({
                success: false,
                message: "Deployment not found."
            });
        }

        const projectName = deployment.project?.name || "Unknown Project";

        await recordActivity(
            "Updated",
            `Deployment ${deployment.version} for project "${projectName}" was updated.`,
            deployment._id
        );

        return res.status(200).json({
            success: true,
            message: "Deployment updated successfully.",
            data: deployment
        });

    } catch (error) {
        console.error("Update deployment error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to update deployment."
        });
    }
};

// DELETE DEPLOYMENT
const deleteDeployment = async (req, res) => {
    try {
        const deployment = await Deployment.findByIdAndDelete(
            req.params.id
        );

        if (!deployment) {
            return res.status(404).json({
                success: false,
                message: "Deployment not found."
            });
        }

        await recordActivity(
            "Deleted",
            `Deployment ${deployment.version} was deleted from project ${deployment.project}.`,
            deployment._id
        );

        return res.status(200).json({
            success: true,
            message: "Deployment deleted successfully."
        });

    } catch (error) {
        console.error("Delete deployment error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to delete deployment."
        });
    }
};

module.exports = {
    createDeployment,
    getDeployments,
    getDeploymentById,
    updateDeployment,
    deleteDeployment
};