// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

interface IAuthManager {
    function verifyAuthorization(
        address vault,
        address recipient,
        uint256 amount,
        bytes32 nonce,
        bytes calldata signature
    ) external returns (bool);
}

contract SecureVault {
    IAuthManager public immutable authManager;

    event Deposit(address indexed sender, uint256 amount);
    event Withdrawal(address indexed recipient, uint256 amount, bytes32 nonce);

    constructor(address _authManager) {
        require(_authManager != address(0), "Invalid Auth Manager");
        authManager = IAuthManager(_authManager);
    }

    receive() external payable {
        emit Deposit(msg.sender, msg.value);
    }

    function withdraw(
        address recipient,
        uint256 amount,
        bytes32 nonce,
        bytes calldata signature
    ) external {
        require(address(this).balance >= amount, "Insufficient vault funds");

        bool authorized = authManager.verifyAuthorization(
            address(this), 
            recipient, 
            amount, 
            nonce, 
            signature
        );
        require(authorized, "Authorization failed");

        (bool sent, ) = payable(recipient).call{value: amount}("");
        require(sent, "ETH Transfer failed");

        emit Withdrawal(recipient, amount, nonce);
    }
}