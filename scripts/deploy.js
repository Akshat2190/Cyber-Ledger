const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  if (!deployer) {
    throw new Error(
      "No deployer wallet found. Add PRIVATE_KEY to the root .env file before deploying to Polygon Amoy."
    );
  }

  console.log("Deploying with:", deployer.address);

  const DocumentRegistry = await hre.ethers.getContractFactory("DocumentRegistry");
  const registry = await DocumentRegistry.deploy(deployer.address);
  await registry.waitForDeployment();

  const network = hre.network.name;
  const blockNumber = await hre.ethers.provider.getBlockNumber();
  const block = await hre.ethers.provider.getBlock(blockNumber);
  const deployedAt = new Date(block.timestamp * 1000).toISOString();

  const out = {
    address: await registry.getAddress(),
    deployer: deployer.address,
    network,
    blockNumber,
    deployedAt,
  };

  const deploymentsDir = path.join(__dirname, "..", "deployments");
  if (!fs.existsSync(deploymentsDir)) fs.mkdirSync(deploymentsDir, { recursive: true });
  fs.writeFileSync(path.join(deploymentsDir, "amoy.json"), JSON.stringify(out, null, 2));

  // Grant deployer issuer role for demo purposes
  try {
    const tx = await registry.grantIssuerRole(deployer.address);
    await tx.wait();
  } catch (e) {
    console.warn("Failed to grant issuer role:", e.message);
  }

  console.log("===================================");
  console.log("CyberLedger deployed successfully");
  console.log("Contract:", await registry.getAddress());
  console.log("Network:", network === 'polygonAmoy' ? 'Polygon Amoy' : network);
  console.log("Block: #", blockNumber);
  console.log("===================================");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
