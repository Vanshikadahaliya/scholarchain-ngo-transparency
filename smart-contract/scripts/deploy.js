const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  console.log("Deploying contracts with account:", deployer.address);

  const ScholarshipFund = await hre.ethers.getContractFactory("ScholarshipFund");

  // In production you would pass the NGO admin address explicitly.
  const ngoAdmin = deployer.address;
  const scholarshipFund = await ScholarshipFund.deploy(ngoAdmin);

  await scholarshipFund.deployed();

  console.log("ScholarshipFund deployed to:", scholarshipFund.address);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

