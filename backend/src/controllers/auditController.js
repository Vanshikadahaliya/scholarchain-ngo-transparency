const Donation = require("../models/Donation");
const Scholarship = require("../models/Scholarship");
const Student = require("../models/Student");

exports.getAuditLogs = async (_req, res) => {
  try {
    const donations = await Donation.find().sort({ createdAt: -1 });
    const scholarships = await Scholarship.find()
      .populate("student")
      .populate("approvedBy")
      .sort({ createdAt: -1 });

    res.json({
      donations,
      allocations: scholarships
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

