const express = require("express");

const router = express.Router();

// Import incident controller functions
const {
    createIncident,
    getIncidents,
    getIncidentById,
    updateIncident,
    deleteIncident
} = require("../controllers/incidentController");


// ==========================================
// INCIDENT API ROUTES
// ==========================================

// GET all incidents
// POST create a new incident

router.route("/")
    .get(getIncidents)
    .post(createIncident);


// GET incident by ID
// PUT update incident
// DELETE incident

router.route("/:id")
    .get(getIncidentById)
    .put(updateIncident)
    .delete(deleteIncident);


// Export router
module.exports = router;