// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title NeuroVaultConsent
 * @notice On-chain consent registry and audit trail for neural data access.
 * @dev Records who uploaded data, who was granted access, and all computation events.
 *      Works alongside Lit Protocol (off-chain access control) and Storacha (storage).
 *
 * Built for PL Genesis: Frontiers of Collaboration Hackathon
 * Sponsors: Zama FHE | Lit Protocol | Storacha | Filecoin
 */
contract NeuroVaultConsent {
    // --- Types ---

    struct NeuralDataRecord {
        address owner;
        string storachaCid;       // Content ID on Storacha/Filecoin
        string dataHash;          // SHA-256 hash of original data
        uint256 uploadedAt;
        bool active;
    }

    struct AccessGrant {
        address grantee;
        string conditionType;     // "wallet", "role", "time", "custom"
        string conditionValue;
        uint256 grantedAt;
        uint256 expiresAt;        // 0 = no expiry
        bool revoked;
    }

    struct ComputationLog {
        address researcher;
        string computationType;   // "alpha_waves", "beta_power", etc.
        string resultHash;        // Hash of encrypted result
        uint256 computedAt;
    }

    // --- State ---

    mapping(string => NeuralDataRecord) public dataRecords;     // CID => record
    mapping(string => AccessGrant[]) public accessGrants;        // CID => grants
    mapping(string => ComputationLog[]) public computationLogs;  // CID => logs
    mapping(address => string[]) public ownerDataCids;           // owner => list of CIDs

    uint256 public totalUploads;
    uint256 public totalComputations;

    // --- Events ---

    event DataRegistered(address indexed owner, string cid, string dataHash, uint256 timestamp);
    event AccessGranted(string indexed cid, address indexed grantee, string conditionType, uint256 expiresAt);
    event AccessRevoked(string indexed cid, address indexed grantee, uint256 timestamp);
    event ComputationRecorded(string indexed cid, address indexed researcher, string computationType, uint256 timestamp);

    // --- Functions ---

    /**
     * @notice Register a new neural data upload on-chain
     * @param cid The Storacha/Filecoin content identifier
     * @param dataHash SHA-256 hash of the original data for integrity verification
     */
    function registerData(string calldata cid, string calldata dataHash) external {
        require(dataRecords[cid].owner == address(0), "CID already registered");

        dataRecords[cid] = NeuralDataRecord({
            owner: msg.sender,
            storachaCid: cid,
            dataHash: dataHash,
            uploadedAt: block.timestamp,
            active: true
        });

        ownerDataCids[msg.sender].push(cid);
        totalUploads++;

        emit DataRegistered(msg.sender, cid, dataHash, block.timestamp);
    }

    /**
     * @notice Grant access to a specific address with conditions
     * @param cid The data CID to grant access to
     * @param grantee The address receiving access
     * @param conditionType Type of condition ("wallet", "role", "time", "custom")
     * @param conditionValue The condition value
     * @param expiresAt Expiry timestamp (0 for no expiry)
     */
    function grantAccess(
        string calldata cid,
        address grantee,
        string calldata conditionType,
        string calldata conditionValue,
        uint256 expiresAt
    ) external {
        require(dataRecords[cid].owner == msg.sender, "Not data owner");
        require(dataRecords[cid].active, "Data not active");

        accessGrants[cid].push(AccessGrant({
            grantee: grantee,
            conditionType: conditionType,
            conditionValue: conditionValue,
            grantedAt: block.timestamp,
            expiresAt: expiresAt,
            revoked: false
        }));

        emit AccessGranted(cid, grantee, conditionType, expiresAt);
    }

    /**
     * @notice Revoke access for a specific grant index
     * @param cid The data CID
     * @param grantIndex Index of the grant to revoke
     */
    function revokeAccess(string calldata cid, uint256 grantIndex) external {
        require(dataRecords[cid].owner == msg.sender, "Not data owner");
        require(grantIndex < accessGrants[cid].length, "Invalid grant index");
        require(!accessGrants[cid][grantIndex].revoked, "Already revoked");

        accessGrants[cid][grantIndex].revoked = true;

        emit AccessRevoked(cid, accessGrants[cid][grantIndex].grantee, block.timestamp);
    }

    /**
     * @notice Record an FHE computation event
     * @param cid The data CID that was computed on
     * @param computationType Type of computation performed
     * @param resultHash Hash of the encrypted result
     */
    function recordComputation(
        string calldata cid,
        string calldata computationType,
        string calldata resultHash
    ) external {
        require(dataRecords[cid].active, "Data not active");

        computationLogs[cid].push(ComputationLog({
            researcher: msg.sender,
            computationType: computationType,
            resultHash: resultHash,
            computedAt: block.timestamp
        }));

        totalComputations++;

        emit ComputationRecorded(cid, msg.sender, computationType, block.timestamp);
    }

    /**
     * @notice Get number of access grants for a CID
     */
    function getAccessGrantCount(string calldata cid) external view returns (uint256) {
        return accessGrants[cid].length;
    }

    /**
     * @notice Get number of computations for a CID
     */
    function getComputationCount(string calldata cid) external view returns (uint256) {
        return computationLogs[cid].length;
    }

    /**
     * @notice Get all CIDs owned by an address
     */
    function getOwnerCids(address owner) external view returns (string[] memory) {
        return ownerDataCids[owner];
    }

    /**
     * @notice Check if an address has active (non-revoked, non-expired) access to a CID
     */
    function hasActiveAccess(string calldata cid, address user) external view returns (bool) {
        AccessGrant[] storage grants = accessGrants[cid];
        for (uint256 i = 0; i < grants.length; i++) {
            if (
                grants[i].grantee == user &&
                !grants[i].revoked &&
                (grants[i].expiresAt == 0 || grants[i].expiresAt > block.timestamp)
            ) {
                return true;
            }
        }
        return false;
    }
}
