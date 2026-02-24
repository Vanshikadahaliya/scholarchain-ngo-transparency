// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ScholarshipFund {
    address public ngoAdmin;
    uint256 public totalDonations;

    struct Allocation {
        string studentId;
        uint256 amount;
        uint256 timestamp;
        address approvedBy;
    }

    Allocation[] public allocations;

    event DonationReceived(address indexed donor, uint256 amount);
    event ScholarshipAllocated(string studentId, uint256 amount);

    modifier onlyAdmin() {
        require(msg.sender == ngoAdmin, "Not NGO admin");
        _;
    }

    constructor(address _ngoAdmin) {
        require(_ngoAdmin != address(0), "Invalid admin address");
        ngoAdmin = _ngoAdmin;
    }

    function donate() external payable {
        require(msg.value > 0, "Amount must be > 0");
        totalDonations += msg.value;
        emit DonationReceived(msg.sender, msg.value);
    }

    function allocateScholarship(string calldata _studentId, uint256 _amount) external onlyAdmin {
        require(bytes(_studentId).length > 0, "Invalid studentId");
        require(_amount > 0, "Amount must be > 0");
        require(_amount <= address(this).balance, "Insufficient contract balance");

        allocations.push(
            Allocation({
                studentId: _studentId,
                amount: _amount,
                timestamp: block.timestamp,
                approvedBy: msg.sender
            })
        );

        emit ScholarshipAllocated(_studentId, _amount);
    }

    function getAllocationsCount() external view returns (uint256) {
        return allocations.length;
    }

    function getAllocation(uint256 index) external view returns (Allocation memory) {
        require(index < allocations.length, "Index out of bounds");
        return allocations[index];
    }
}

