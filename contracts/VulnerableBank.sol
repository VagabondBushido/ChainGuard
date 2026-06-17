// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title VulnerableBank
 * @notice Intentionally vulnerable contract for ChainGuard AI demo
 * @dev DO NOT deploy to mainnet — for testing only
 */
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
        selfdestruct(payable(msg.sender));
    }
}
