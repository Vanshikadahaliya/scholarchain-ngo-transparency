const { ethers } = require("ethers");
const Scholarship = require("../models/Scholarship");
const Student = require("../models/Student");
const { allocateScholarshipOnChain } = require("../services/blockchainService");

exports.allocateScholarship = async (req, res) => {
  try {
    const { studentId, amount } = req.body; // amount in ETH

    if (!studentId || !amount) {
      return res.status(400).json({ message: "studentId and amount are required" });
    }

    const student = await Student.findOne({ studentId });
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const amountWei = ethers.parseEther(String(amount));

    const txHash = await allocateScholarshipOnChain(studentId, amountWei);

    const scholarship = await Scholarship.create({
      student: student._id,
      amount,
      status: "approved",
      blockchainTxHash: txHash,
      approvedBy: req.user.id
    });

    res.status(201).json(scholarship);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

