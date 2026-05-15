// SPDX-License-Identifier: MIT
pragma solidity 0.8.20;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

library StringsInternal {
    function toString(uint256 value) internal pure returns (string memory) {
        if (value == 0) {
            return "0";
        }
        uint256 temp = value;
        uint256 digits;
        while (temp != 0) {
            digits++;
            temp /= 10;
        }
        bytes memory buffer = new bytes(digits);
        while (value != 0) {
            digits -= 1;
            buffer[digits] = bytes1(uint8(48 + uint256(value % 10)));
            value /= 10;
        }
        return string(buffer);
    }
}

contract DocumentRegistry is ReentrancyGuard, Ownable, Pausable {

    struct Document {
        string documentHash;
        address owner;
        address registeredBy;
        uint256 timestamp;
        string documentName;
        string documentType;
        string documentId;
        bool isRevoked;
        bool isInstitutional;
        string ipfsCID;
    }

    mapping(address => bool) public isIssuer;
    mapping(address => bool) public isVerifier;

    mapping(string => Document) private documents; // hash -> Document
    mapping(address => string[]) private ownerDocs; // owner -> hashes
    mapping(string => string) private idToHash; // docId -> hash

    event DocumentRegistered(string indexed hash, address indexed owner, uint256 timestamp, string documentId);
    event DocumentRevoked(string indexed hash, address indexed owner, uint256 timestamp);
    event DocumentVerified(string indexed hash, address indexed verifier, uint256 timestamp);

    modifier onlyIssuer() {
        require(isIssuer[msg.sender], "Not an authorized issuer");
        _;
    }

    constructor(address initialOwner) Ownable(initialOwner) {}

    function _toHex6(uint24 value) internal pure returns (string memory) {
        bytes memory alphabet = "0123456789abcdef";
        bytes memory str = new bytes(6);
        for (uint i = 0; i < 6; ++i) {
            uint8 nibble = uint8((value >> ((5 - i) * 4)) & 0xF);
            str[i] = alphabet[nibble];
        }
        return string(str);
    }

    function _generateDocumentId(string memory hash) internal view returns (string memory) {
        bytes32 h = keccak256(abi.encodePacked(hash, msg.sender, block.timestamp));
        uint24 prefix = uint24(uint256(h) & 0xFFFFFF);
        string memory hex6 = _toHex6(prefix);
        return string(abi.encodePacked("CL-", hex6));
    }

    function registerDocument(string memory hash, string memory name, string memory docType, string memory ipfsCID)
        public
        nonReentrant
        whenNotPaused
    {
        require(bytes(hash).length > 0, "Hash cannot be empty");
        require(documents[hash].timestamp == 0, "Document already registered");

        string memory docId = _generateDocumentId(hash);

        Document memory d = Document({
            documentHash: hash,
            owner: msg.sender,
            registeredBy: msg.sender,
            timestamp: block.timestamp,
            documentName: name,
            documentType: docType,
            documentId: docId,
            isRevoked: false,
            isInstitutional: false,
            ipfsCID: ipfsCID
        });

        documents[hash] = d;
        ownerDocs[msg.sender].push(hash);
        idToHash[docId] = hash;

        emit DocumentRegistered(hash, msg.sender, block.timestamp, docId);
    }

    function registerOnBehalf(string memory hash, string memory name, string memory docType, string memory ipfsCID, address actualOwner)
        public
        onlyIssuer
        nonReentrant
        whenNotPaused
    {
        require(bytes(hash).length > 0, "Hash cannot be empty");
        require(documents[hash].timestamp == 0, "Document already registered");
        require(actualOwner != address(0), "Invalid owner");

        string memory docId = _generateDocumentId(hash);

        Document memory d = Document({
            documentHash: hash,
            owner: actualOwner,
            registeredBy: msg.sender,
            timestamp: block.timestamp,
            documentName: name,
            documentType: docType,
            documentId: docId,
            isRevoked: false,
            isInstitutional: true,
            ipfsCID: ipfsCID
        });

        documents[hash] = d;
        ownerDocs[actualOwner].push(hash);
        idToHash[docId] = hash;

        emit DocumentRegistered(hash, actualOwner, block.timestamp, docId);
    }

    function verifyDocument(string memory hash)
        public
        view
        returns (
            bool exists,
            bool isRevokedFlag,
            address ownerAddr,
            uint256 timestamp,
            string memory name,
            string memory docType,
            string memory docId,
            string memory ipfsCID
        )
    {
        Document memory d = documents[hash];
        if (d.timestamp == 0) {
            return (false, false, address(0), 0, "", "", "", "");
        }
        return (true, d.isRevoked, d.owner, d.timestamp, d.documentName, d.documentType, d.documentId, d.ipfsCID);
    }

    function revokeDocument(string memory hash) public {
        Document storage d = documents[hash];
        require(d.timestamp != 0, "Document not found");
        require(msg.sender == d.owner, "Only owner can revoke");
        d.isRevoked = true;
        emit DocumentRevoked(hash, d.owner, block.timestamp);
    }

    function getDocumentsByOwner(address owner) public view returns (string[] memory) {
        return ownerDocs[owner];
    }

    function getDocumentById(string memory docId) public view returns (Document memory) {
        string memory hash = idToHash[docId];
        return documents[hash];
    }

    // Role management
    function grantIssuerRole(address account) public onlyOwner {
        isIssuer[account] = true;
    }

    function revokeIssuerRole(address account) public onlyOwner {
        isIssuer[account] = false;
    }

    function grantVerifierRole(address account) public onlyOwner {
        isVerifier[account] = true;
    }

    function revokeVerifierRole(address account) public onlyOwner {
        isVerifier[account] = false;
    }

    function pause() public onlyOwner {
        _pause();
    }

    function unpause() public onlyOwner {
        _unpause();
    }
}
