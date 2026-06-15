// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title MantleGuard AI - On-chain AI audit records for Mantle contracts
/// @notice Records AI-powered security analysis results permanently on Mantle
contract MantleGuardAI {
    struct AuditRecord {
        address auditor;
        address targetContract;
        bytes32 findingsHash;
        uint8 riskScore;
        string summary;
        uint256 timestamp;
    }

    uint256 public recordCount;
    mapping(uint256 => AuditRecord) public records;
    mapping(address => uint256[]) public auditsByTarget;

    event AIAuditRecorded(
        uint256 indexed recordId,
        address indexed auditor,
        address indexed targetContract,
        bytes32 findingsHash,
        uint8 riskScore
    );

    /// @notice AI agent triggers this after analysis — writes inference result on-chain
    function recordAIAudit(
        address targetContract,
        bytes32 findingsHash,
        uint8 riskScore,
        string calldata summary
    ) external returns (uint256 recordId) {
        require(targetContract != address(0), "Invalid target");
        require(riskScore <= 100, "Risk score max 100");
        require(bytes(summary).length > 0, "Summary required");

        recordId = recordCount;
        records[recordId] = AuditRecord({
            auditor: msg.sender,
            targetContract: targetContract,
            findingsHash: findingsHash,
            riskScore: riskScore,
            summary: summary,
            timestamp: block.timestamp
        });

        auditsByTarget[targetContract].push(recordId);
        recordCount++;

        emit AIAuditRecorded(recordId, msg.sender, targetContract, findingsHash, riskScore);
    }

    function getRecord(uint256 recordId) external view returns (AuditRecord memory) {
        require(recordId < recordCount, "Record not found");
        return records[recordId];
    }

    function getAuditsForTarget(address target) external view returns (uint256[] memory) {
        return auditsByTarget[target];
    }

    function getLatestAudit(address target) external view returns (AuditRecord memory) {
        uint256[] memory ids = auditsByTarget[target];
        require(ids.length > 0, "No audits");
        return records[ids[ids.length - 1]];
    }
}
