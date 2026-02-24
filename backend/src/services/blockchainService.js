const { ethers } = require("ethers");
const path = require("path");
const fs = require("fs");

let contractInstance;

const getContract = () => {
  if (contractInstance) return contractInstance;

  const rpcUrl = process.env.RPC_URL;
  const contractAddress = process.env.CONTRACT_ADDRESS;
  const privateKey = process.env.NGO_ADMIN_PRIVATE_KEY;

  if (!rpcUrl || !contractAddress || !privateKey) {
    throw new Error("Blockchain env vars not configured");
  }

  const provider = new ethers.JsonRpcProvider(rpcUrl);
  const wallet = new ethers.Wallet(privateKey, provider);

  const artifactsPath = path.join(
    __dirname,
    "..",
    "..",
    "..",
    "smart-contract",
    "artifacts",
    "contracts",
    "ScholarshipFund.sol",
    "ScholarshipFund.json"
  );

  const artifact = JSON.parse(fs.readFileSync(artifactsPath, "utf8"));

  contractInstance = new ethers.Contract(contractAddress, artifact.abi, wallet);
  return contractInstance;
};

const allocateScholarshipOnChain = async (studentId, amountWei) => {
  const contract = getContract();
  const tx = await contract.allocateScholarship(studentId, amountWei);
  const receipt = await tx.wait();
  return receipt.transactionHash;
};

module.exports = {
  allocateScholarshipOnChain
};

