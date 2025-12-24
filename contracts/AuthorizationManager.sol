// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/utils/cryptography/EIP712.sol";

contract AuthorizationManager is EIP712 {
    using ECDSA for bytes32;

    mapping(bytes32 => bool) public isNonceUsed;
    address public immutable signerAddress;

    event AuthorizationConsumed(bytes32 indexed nonce, address indexed vault, address recipient);

    constructor(address _signerAddress) EIP712("SecureVaultAuth", "1") {
        require(_signerAddress != address(0), "Invalid signer");
        signerAddress = _signerAddress;
    }

    function verifyAuthorization(
        address vault,
        address recipient,
        uint256 amount,
        bytes32 nonce,
        bytes calldata signature
    ) external returns (bool) {
        require(!isNonceUsed[nonce], "Authorization already used");

        bytes32 structHash = keccak256(
            abi.encode(
                keccak256("Withdrawal(address vault,address recipient,uint256 amount,bytes32 nonce)"),
                vault,
                recipient,
                amount,
                nonce
            )
        );

        bytes32 digest = _hashTypedDataV4(structHash);
        address recoveredSigner = ECDSA.recover(digest, signature);
        require(recoveredSigner == signerAddress, "Invalid signature");

        isNonceUsed[nonce] = true;
        emit AuthorizationConsumed(nonce, vault, recipient);
        
        return true;
    }
}