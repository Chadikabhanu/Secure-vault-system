import { expect } from "chai";
import hre from "hardhat";
const { ethers } = hre;

describe("SecureVault System", function () {
  let authManager, vault;
  let owner, recipient, attacker;
  let chainId;

  // This runs before every test
  beforeEach(async function () {
    [owner, recipient, attacker] = await ethers.getSigners();

    // 1. Deploy Auth Manager
    const AuthFactory = await ethers.getContractFactory("AuthorizationManager");
    authManager = await AuthFactory.deploy(owner.address);
    await authManager.waitForDeployment();

    // 2. Deploy Vault
    const VaultFactory = await ethers.getContractFactory("SecureVault");
    vault = await VaultFactory.deploy(await authManager.getAddress());
    await vault.waitForDeployment();

    // 3. Get Chain ID for the signature
    const network = await ethers.provider.getNetwork();
    chainId = network.chainId;
  });

  it("Should allow a valid withdrawal", async function () {
    // A. Fund the Vault (Deposit 10 ETH)
    await owner.sendTransaction({
      to: await vault.getAddress(),
      value: ethers.parseEther("10.0")
    });

    // B. Create the Authorization (Off-Chain)
    const amount = ethers.parseEther("1.0");
    const nonce = ethers.hexlify(ethers.randomBytes(32)); // Unique ID

    // Data structure matching the Solidity contract
    const domain = {
      name: "SecureVaultAuth",
      version: "1",
      chainId: chainId,
      verifyingContract: await authManager.getAddress()
    };

    const types = {
      Withdrawal: [
        { name: "vault", type: "address" },
        { name: "recipient", type: "address" },
        { name: "amount", type: "uint256" },
        { name: "nonce", type: "bytes32" }
      ]
    };

    const value = {
      vault: await vault.getAddress(),
      recipient: recipient.address,
      amount: amount,
      nonce: nonce
    };

    // Sign the data
    const signature = await owner.signTypedData(domain, types, value);

    // C. Execute Withdrawal
    // We expect the Vault balance to drop by 1.0 and Recipient to gain 1.0
    await expect(
      vault.withdraw(recipient.address, amount, nonce, signature)
    ).to.changeEtherBalances(
      [vault, recipient],
      [ethers.parseEther("-1.0"), ethers.parseEther("1.0")]
    );
  });

  it("Should prevent replay attacks (using the same signature twice)", async function () {
    // Setup: Fund vault and perform one valid withdrawal
    await owner.sendTransaction({
      to: await vault.getAddress(),
      value: ethers.parseEther("10.0")
    });

    const amount = ethers.parseEther("1.0");
    const nonce = ethers.hexlify(ethers.randomBytes(32));

    const domain = {
      name: "SecureVaultAuth",
      version: "1",
      chainId: chainId,
      verifyingContract: await authManager.getAddress()
    };

    const types = {
      Withdrawal: [
        { name: "vault", type: "address" },
        { name: "recipient", type: "address" },
        { name: "amount", type: "uint256" },
        { name: "nonce", type: "bytes32" }
      ]
    };

    const value = {
      vault: await vault.getAddress(),
      recipient: recipient.address,
      amount: amount,
      nonce: nonce
    };

    const signature = await owner.signTypedData(domain, types, value);

    // First withdrawal: SUCCESS
    await vault.withdraw(recipient.address, amount, nonce, signature);

    // Second withdrawal with same data: FAIL
    // FIXED: The error message now matches the contract exactly
    await expect(
      vault.withdraw(recipient.address, amount, nonce, signature)
    ).to.be.revertedWith("Authorization already used");
  });
});