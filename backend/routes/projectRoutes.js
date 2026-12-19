const express = require("express");

const router = express.Router();

// Import project controller functions
const {
    createProject,
    getProjects,
    updateProject,
    deleteProject
} = require("../controllers/projectController");


// ==========================================
// PROJECT API ROUTES
// ==========================================

// GET all projects
// POST create a new project
router.route("/")
    .get(getProjects)
    .post(createProject);


// PUT update a project
// DELETE a project
router.route("/:id")
    .put(updateProject)
    .delete(deleteProject);


// Export router
module.exports = router;