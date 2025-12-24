# Secure Vault System

A decentralized, multi-contract vault system designed to separate asset custody from authorization logic. This project implements **EIP-712** typed structured data signing to ensure secure, replay-resistant withdrawals.

## 🏛 System Architecture

The system is composed of two primary smart contracts:

1.  **SecureVault (`SecureVault.sol`)**:
    * **Responsibility**: Holds funds (ETH) and executes transfers.
    * **Constraint**: Never validates signatures itself. It delegates trust to the Authorization Manager.
    * **Security**: Checks external validation results before moving funds (Checks-Effects-Interactions pattern).

2.  **AuthorizationManager (`AuthorizationManager.sol`)**:
    * **Responsibility**: Validates off-chain cryptographic signatures.
    * **Constraint**: Does not hold funds.
    * **Security**: Maintains a registry of used nonces to prevent replay attacks.

### Interaction Flow

```mermaid
sequenceDiagram
    participant User
    participant Admin (Off-Chain)
    participant SecureVault
    participant AuthManager

    User->>Admin: Request Withdrawal
    Admin-->>User: Sign(amount, recipient, nonce, vaultAddress)
    User->>SecureVault: withdraw(amount, recipient, nonce, signature)
    SecureVault->>AuthManager: verifyAuthorization(...)
    AuthManager->>AuthManager: Check Replay (nonce used?)
    AuthManager->>AuthManager: Recover Signer (EIP-712)
    AuthManager-->>SecureVault: Returns True
    SecureVault->>User: Transfer Funds