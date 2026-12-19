const Project = require("../models/Project");
const { createActivity } = require("./activityController");

// ==========================================
// CREATE A NEW PROJECT
// ==========================================

const createProject = async (req, res) => {
    try {
        const { name, description, repositoryUrl } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Project name is required"
            });
        }

        const project = await Project.create({
            name,
            description,
            repositoryUrl
        });

        // Record activity
        await createActivity(
            "Created",
            `Project "${project.name}" was created.`,
            "Project",
            project._id
        );

        res.status(201).json({
            success: true,
            message: "Project created successfully",
            data: project
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// GET ALL PROJECTS
// ==========================================

const getProjects = async (req, res) => {
    try {
        const projects = await Project.find().sort({
            createdAt: -1
        });

        res.status(200).json({
            success: true,
            count: projects.length,
            data: projects
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// UPDATE A PROJECT
// ==========================================

const updateProject = async (req, res) => {
    try {
        const project = await Project.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        // Record activity
        await createActivity(
            "Updated",
            `Project "${project.name}" was updated.`,
            "Project",
            project._id
        );

        res.status(200).json({
            success: true,
            message: "Project updated successfully",
            data: project
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// DELETE A PROJECT
// ==========================================

const deleteProject = async (req, res) => {
    try {
        const project = await Project.findByIdAndDelete(
            req.params.id
        );

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        // Record activity
        await createActivity(
            "Deleted",
            `Project "${project.name}" was deleted.`,
            "Project",
            project._id
        );

        res.status(200).json({
            success: true,
            message: "Project deleted successfully"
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
    createProject,
    getProjects,
    updateProject,
    deleteProject
};