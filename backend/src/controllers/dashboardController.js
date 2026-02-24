const Donation = require("../models/Donation");
const Scholarship = require("../models/Scholarship");

exports.getDashboard = async (_req, res) => {
  try {
    const donations = await Donation.find();
    const scholarships = await Scholarship.find();

    const totalDonations = donations.reduce((sum, d) => sum + d.amount, 0);
    const totalAllocated = scholarships.reduce((sum, s) => sum + s.amount, 0);

    res.json({
      totalDonations,
      totalAllocated,
      donationsCount: donations.length,
      scholarshipsCount: scholarships.length
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

