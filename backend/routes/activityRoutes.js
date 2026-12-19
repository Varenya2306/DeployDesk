const express = require("express");

const router = express.Router();

const {
    getActivities
} = require("../controllers/activityController");

// GET all activity logs
router.get("/", getActivities);

module.exports = router;