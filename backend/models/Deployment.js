const mongoose = require("mongoose");

const deploymentSchema = new mongoose.Schema(
    {
        project: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Project",
            required: true
        },

        version: {
            type: String,
            required: true,
            trim: true
        },

        environment: {
            type: String,
            enum: ["Development", "Testing", "Staging", "Production"],
            required: true
        },

        status: {
            type: String,
            enum: ["Pending", "Successful", "Failed", "Rolled Back"],
            default: "Pending"
        },

        deployedBy: {
            type: String,
            trim: true,
            default: "Admin"
        },

        deploymentDate: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

const Deployment = mongoose.model("Deployment", deploymentSchema);

module.exports = Deployment;