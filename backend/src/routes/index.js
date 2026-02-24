const express = require("express");
const auth = require("../middleware/auth");
const authorizeRoles = require("../middleware/role");
const authController = require("../controllers/authController");
const donationController = require("../controllers/donationController");
const allocationController = require("../controllers/allocationController");
const dashboardController = require("../controllers/dashboardController");
const auditController = require("../controllers/auditController");

const router = express.Router();

// Auth
router.post("/auth/register", authController.register);
router.post("/auth/login", authController.login);

// Donations
router.post(
  "/donate",
  auth,
  authorizeRoles("donor", "admin"),
  donationController.createDonation
);

// Scholarship allocation (admin only)
router.post(
  "/allocate",
  auth,
  authorizeRoles("admin"),
  allocationController.allocateScholarship
);

// Dashboard
router.get("/dashboard", auth, dashboardController.getDashboard);

// Audit logs
router.get(
  "/audit-logs",
  auth,
  authorizeRoles("admin", "staff"),
  auditController.getAuditLogs
);

module.exports = router;

