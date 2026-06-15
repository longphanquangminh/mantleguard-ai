const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Balance:", hre.ethers.formatEther(balance), "MNT");

  const MantleGuardAI = await hre.ethers.getContractFactory("MantleGuardAI");
  const contract = await MantleGuardAI.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("MantleGuardAI deployed to:", address);

  const outDir = path.join(__dirname, "..", "frontend", "src");
  fs.writeFileSync(
    path.join(outDir, "contract.json"),
    JSON.stringify({ address, network: "mantleSepolia", chainId: 5003 }, null, 2)
  );

  console.log("\nNext: npm run verify (after 30s) or verify manually on explorer");
  console.log("Explorer:", `https://explorer.sepolia.mantle.xyz/address/${address}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
