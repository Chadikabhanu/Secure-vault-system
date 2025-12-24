import hre from "hardhat";

async function main() {
  // Get the account that is deploying the contracts
  const [deployer] = await hre.ethers.getSigners();
  
  console.log("------------------------------------------------");
  console.log("Deploying contracts with account:", deployer.address);

  // 1. Deploy AuthorizationManager
  // We pass 'deployer.address' to the constructor, making this account the Admin
  const authFactory = await hre.ethers.getContractFactory("AuthorizationManager");
  const authManager = await authFactory.deploy(deployer.address);
  
  // Wait for the deployment transaction to finish
  await authManager.waitForDeployment();
  const authAddress = await authManager.getAddress();

  console.log("AuthorizationManager deployed to:", authAddress);

  // 2. Deploy SecureVault
  // We pass the address of the just-deployed AuthManager
  const vaultFactory = await hre.ethers.getContractFactory("SecureVault");
  const vault = await vaultFactory.deploy(authAddress);
  
  await vault.waitForDeployment();
  const vaultAddress = await vault.getAddress();

  console.log("SecureVault deployed to:       ", vaultAddress);
  console.log("------------------------------------------------");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});