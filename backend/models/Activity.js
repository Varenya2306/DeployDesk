const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
    {
        action: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true,
            trim: true
        },

        entityType: {
            type: String,
            enum: ["Project", "Deployment", "Incident"],
            required: true
        },

        entityId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true
        },

        performedBy: {
            type: String,
            default: "Admin"
        }
    },
    {
        timestamps: true
    }
);

const Activity = mongoose.model("Activity", activitySchema);

module.exports = Activity;