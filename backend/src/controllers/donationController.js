const Donation = require("../models/Donation");

// This expects the frontend (MetaMask) to have already sent the on-chain donation
// and then call this endpoint with the tx hash and amount.
exports.createDonation = async (req, res) => {
  try {
    const { amount, blockchainTxHash, donorWalletAddress } = req.body;

    if (!amount || !blockchainTxHash) {
      return res.status(400).json({ message: "amount and blockchainTxHash are required" });
    }

    const donation = await Donation.create({
      donor: req.user?.id,
      amount,
      blockchainTxHash,
      donorWalletAddress
    });

    res.status(201).json(donation);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getDonationsSummary = async (_req, res) => {
  try {
    const donations = await Donation.find().sort({ createdAt: -1 });
    const total = donations.reduce((sum, d) => sum + d.amount, 0);

    res.json({ total, donations });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

