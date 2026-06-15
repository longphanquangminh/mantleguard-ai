const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const cfg = JSON.parse(
    fs.readFileSync(path.join(__dirname, "..", "frontend", "src", "contract.json"), "utf8")
  );
  await hre.run("verify:verify", {
    address: cfg.address,
    constructorArguments: [],
  });
  console.log("Verified:", cfg.address);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
