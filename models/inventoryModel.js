const mongoose = require("mongoose");
const inventorySchema = new mongoose.Schema(
  {
    inventoryType: {
      type: String,
      required: [true, "Inventory type is required"],
      enum: ["in", "out"],
    },
    bloodGroup: {
      type: String,
      required: [true, "Blood group is required"],
      enum: ["O+", "O-", "AB+", "AB-", "A+", "A-", "B+", "B-"],
    },
    quantity: {
      type: Number,
      required: [true, "Blood quantity is required"],
      
    },
    email: {
      type: String,
      required: function() {
        return this.inventoryType === "in";
      },
    },
    organisation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: [true, "Organisation is required"],
    },
    hospital: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: function () {
        return this.inventoryType === "out";
      },
    },
    donar: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: function () {
        return this.inventoryType === "in";
      },
    },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Processing", "Completed", "Rejected", "Cancelled"],
      default: function() {
        return this.inventoryType === "in" ? "Completed" : "Pending";
      }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Inventory", inventorySchema);
