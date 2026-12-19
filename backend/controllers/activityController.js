const Activity = require("../models/Activity");

// CREATE ACTIVITY LOG
const createActivity = async (action, description, entityType, entityId) => {
    try {
        await Activity.create({
            action,
            description,
            entityType,
            entityId,
            performedBy: "Admin"
        });
    } catch (error) {
        console.error("Activity logging failed:", error.message);
    }
};

// GET ALL ACTIVITY LOGS
const getActivities = async (req, res) => {
    try {
        const activities = await Activity.find()
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: activities.length,
            data: activities
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createActivity,
    getActivities
};