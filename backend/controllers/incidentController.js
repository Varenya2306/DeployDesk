const Incident = require("../models/Incident");
const Project = require("../models/Project");
const mongoose = require("mongoose");
const { createActivity } = require("./activityController");

// ==========================================
// CREATE INCIDENT
// ==========================================

const createIncident = async (req, res) => {
    try {
        const { title, description, project, severity, status, assignedTo } = req.body;

        if (!title || !description || !project) {
            return res.status(400).json({
                success: false,
                message: "Title, description and project are required"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(project)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        const existingProject = await Project.findById(project);

        if (!existingProject) {
            return res.status(404).json({
                success: false,
                message: "Associated project not found"
            });
        }

        const incident = await Incident.create({
            title,
            description,
            project,
            severity,
            status,
            assignedTo
        });

        // Record activity
        await createActivity(
            "Created",
            `Incident "${incident.title}" was created for project "${existingProject.name}".`,
            "Incident",
            incident._id
        );

        res.status(201).json({
            success: true,
            message: "Incident created successfully",
            data: incident
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// GET ALL INCIDENTS
// ==========================================

const getIncidents = async (req, res) => {
    try {
        const incidents = await Incident.find()
            .populate("project", "name")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: incidents.length,
            data: incidents
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// GET INCIDENT BY ID
// ==========================================

const getIncidentById = async (req, res) => {
    try {
        const incident = await Incident.findById(req.params.id)
            .populate("project", "name");

        if (!incident) {
            return res.status(404).json({
                success: false,
                message: "Incident not found"
            });
        }

        res.status(200).json({
            success: true,
            data: incident
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// UPDATE INCIDENT
// ==========================================

const updateIncident = async (req, res) => {
    try {
        const updates = { ...req.body };

        if (updates.project) {
            if (!mongoose.Types.ObjectId.isValid(updates.project)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid project ID"
                });
            }

            const existingProject = await Project.findById(updates.project);

            if (!existingProject) {
                return res.status(404).json({
                    success: false,
                    message: "Associated project not found"
                });
            }
        }

        if (updates.status === "Resolved") {
            updates.resolvedAt = new Date();
        } else if (updates.status) {
            updates.resolvedAt = null;
        }

        const incident = await Incident.findByIdAndUpdate(
            req.params.id,
            updates,
            {
                new: true,
                runValidators: true
            }
        ).populate("project", "name");

        if (!incident) {
            return res.status(404).json({
                success: false,
                message: "Incident not found"
            });
        }

        // Record activity
        const action = incident.status === "Resolved"
            ? "Resolved"
            : "Updated";

        await createActivity(
            action,
            `Incident "${incident.title}" was ${action.toLowerCase()}.`,
            "Incident",
            incident._id
        );

        res.status(200).json({
            success: true,
            message: "Incident updated successfully",
            data: incident
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// DELETE INCIDENT
// ==========================================

const deleteIncident = async (req, res) => {
    try {
        const incident = await Incident.findByIdAndDelete(
            req.params.id
        );

        if (!incident) {
            return res.status(404).json({
                success: false,
                message: "Incident not found"
            });
        }

        // Record activity
        await createActivity(
            "Deleted",
            `Incident "${incident.title}" was deleted.`,
            "Incident",
            incident._id
        );

        res.status(200).json({
            success: true,
            message: "Incident deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// EXPORT FUNCTIONS
// ==========================================

module.exports = {
    createIncident,
    getIncidents,
    getIncidentById,
    updateIncident,
    deleteIncident
};