// Sample contract data
export const SAMPLE_CONTRACTS = {
  vulnerable: {
    name: 'VulnerableBank.sol',
    label: 'Vulnerable Contract',
    description: 'Reentrancy & tx.origin bugs',
    code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract VulnerableBank {
    mapping(address => uint256) public balances;

    function deposit() external payable {
        balances[msg.sender] += msg.value;
    }

    function withdraw(uint256 amount) external {
        require(balances[msg.sender] >= amount, "Insufficient balance");

        // VULNERABLE: external call before state update (reentrancy)
        (bool sent, ) = msg.sender.call{value: amount}("");
        require(sent, "Transfer failed");

        balances[msg.sender] -= amount;
    }

    function isOwner() public view returns (bool) {
        // VULNERABLE: tx.origin for auth
        return tx.origin == msg.sender;
    }

    function destroy() external {
        // VULNERABLE: anyone can destroy
        selfdestruct(payable(msg.sender));
    }
}`,
  },
  secure: {
    name: 'SecureVault.sol',
    label: 'Secure Contract',
    description: 'OpenZeppelin best practices',
    code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract SecureVault is ReentrancyGuard, Ownable {
    mapping(address => uint256) private balances;

    event Deposited(address indexed user, uint256 amount);
    event Withdrawn(address indexed user, uint256 amount);

    error InsufficientBalance();
    error TransferFailed();

    function deposit() external payable nonReentrant {
        balances[msg.sender] += msg.value;
        emit Deposited(msg.sender, msg.value);
    }

    function withdraw(uint256 amount) external nonReentrant {
        if (balances[msg.sender] < amount) revert InsufficientBalance();

        balances[msg.sender] -= amount;

        (bool sent, ) = msg.sender.call{value: amount}("");
        if (!sent) revert TransferFailed();

        emit Withdrawn(msg.sender, amount);
    }

    function getBalance(address user) external view returns (uint256) {
        return balances[user];
    }
}`,
  },
};
