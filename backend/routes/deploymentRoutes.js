const express = require("express");

const router = express.Router();

// Import deployment controller functions
const {
    createDeployment,
    getDeployments,
    getDeploymentById,
    updateDeployment,
    deleteDeployment
} = require("../controllers/deploymentController");


// ==========================================
// DEPLOYMENT ROUTES
// ==========================================

// GET all deployments
// POST a new deployment

router.route("/")
    .get(getDeployments)
    .post(createDeployment);


// GET deployment by ID
// PUT update deployment
// DELETE deployment

router.route("/:id")
    .get(getDeploymentById)
    .put(updateDeployment)
    .delete(deleteDeployment);


// Export router

module.exports = router;