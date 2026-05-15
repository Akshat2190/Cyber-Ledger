# CyberLedger — Blockchain Document Authentication System

A decentralized document verification and authentication platform built on blockchain. Users register document hashes on Polygon Amoy, verify authenticity instantly, detect tampering, and maintain immutable audit logs.

---

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture & Folder Structure](#architecture--folder-structure)
3. [Tech Stack](#tech-stack)
4. [Smart Contract Layer](#smart-contract-layer)
5. [Backend API Layer](#backend-api-layer)
6. [Frontend Layer](#frontend-layer)
7. [How Everything Works](#how-everything-works)
8. [Setup & Installation](#setup--installation)
9. [Running the System](#running-the-system)
10. [File Reference](#file-reference)

---

## Project Overview

**CyberLedger** is a 3-layer system:

- **Layer 1 (Smart Contract)**: Immutable document registry on Polygon Amoy blockchain
- **Layer 2 (Backend API)**: Node.js/Express service for logging, notifications, and analytics
- **Layer 3 (Frontend)**: React/Vite UI for registration, verification, audit logs

**Use Cases:**
- Register original documents (PDFs, images, certificates) by their file hash
- Verify document authenticity by querying the blockchain
- Detect tampering (file hash changed = alert)
- Maintain institutional audit trails
- Send email notifications of verification results

---

## Architecture & Folder Structure

```
CyberLedger/
│
├── contracts/                          # ⛓️ Smart contract layer
│   └── DocumentRegistry.sol            # Main contract (10 functions)
│
├── scripts/                            # Deployment & automation
│   └── deploy.js                       # Deploy contract & save metadata
│
├── test/                               # Test suite
│   └── DocumentRegistry.test.cjs       # 16 comprehensive tests
│
├── backend/                            # 🌐 Backend API layer
│   ├── server.js                       # Express app entry point
│   ├── package.json                    # Backend dependencies
│   ├── .env.example                    # Backend env template
│   ├── config/
│   │   └── db.js                       # MongoDB connection helper
│   ├── models/
│   │   └── VerificationLog.js          # Mongoose schema (audit logs)
│   ├── middleware/
│   │   └── apiKey.js                   # API key authentication
│   └── routes/
│       ├── documents.js                # Document verification endpoints
│       └── admin.js                    # Admin stats endpoints
│
├── frontend/                           # ⚛️ Frontend React/Vite layer
│   ├── package.json                    # Frontend dependencies
│   ├── .env.example                    # Frontend env template
│   ├── vite.config.js                  # Vite configuration
│   ├── eslint.config.js                # ESLint rules
│   ├── index.html                      # HTML entry point
│   ├── src/
│   │   ├── main.jsx                    # React app mount point
│   │   ├── App.jsx                     # Root component
│   │   ├── index.css                   # Global styles
│   │   ├── assets/                     # Static images/media
│   │   ├── components/                 # Reusable UI components
│   │   │   ├── DemoModeBanner.jsx
│   │   │   ├── ResultOverlay.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── StatusBadge.jsx
│   │   │   ├── TerminalBlock.jsx
│   │   │   └── WalletConnect.jsx
│   │   ├── hooks/                      # Custom React hooks
│   │   │   ├── useContract.js          # Smart contract interaction
│   │   │   ├── useFileHash.js          # File hashing utility
│   │   │   └── useWallet.js            # Wallet connection
│   │   ├── pages/                      # Page components
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Landing.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Verify.jsx
│   │   │   └── AuditLog.jsx
│   │   └── utils/                      # Helper utilities
│   │       ├── contractConfig.js       # Contract address & ABI
│   │       ├── demoData.js
│   │       ├── formatAddress.js
│   │       └── hashFile.js
│   └── public/                         # Static assets
│
├── deployments/                        # Generated at deploy time
│   └── amoy.json                       # Deployment metadata
│
├── artifacts/                          # Compiled contract output
├── cache/                              # Hardhat cache
├── node_modules/                       # Root dependencies (Hardhat, etc.)
│
├── .env.example                        # Root env (blockchain settings)
├── .gitignore
├── hardhat.config.cjs                  # Hardhat configuration
├── package.json                        # Root dependencies (Hardhat, toolchain)
└── README.md                           # This file

```

---

## Tech Stack

### Smart Contract Layer
- **Solidity**: 0.8.20
- **Framework**: Hardhat 2.22.0
- **Libraries**: 
  - OpenZeppelin Contracts 5.6.1 (ReentrancyGuard, Ownable, Pausable)
- **Deployment**: Hardhat scripts
- **Network**: Polygon Amoy (chainId: 80002)

### Backend API Layer
- **Runtime**: Node.js
- **Framework**: Express 4.18.2
- **Database**: MongoDB (via Mongoose 7.0.0)
- **Email**: Nodemailer 6.9.0
- **Middleware**: CORS, API key authentication
- **Dev Tool**: Nodemon (auto-restart on file changes)

### Frontend Layer
- **Framework**: React 19.2.6
- **Build Tool**: Vite 8.0.12
- **Web3 Integration**: ethers.js 6.16.0
- **UI Libraries**: 
  - react-router-dom 7.15.1 (routing)
  - qrcode.react 4.2.0 (QR code generation)
  - Tailwind CSS 4.3.0 (styling)
- **Dev Tools**: ESLint, TypeScript support

### Testing
- **Framework**: Mocha (via Hardhat)
- **Assertions**: Chai 4.3.7
- **Web3**: ethers.js 6.16.0 for contract testing

---

## Smart Contract Layer

### File: `contracts/DocumentRegistry.sol`

**Solidity Version**: 0.8.20  
**Inheritance**: ReentrancyGuard, Ownable, Pausable

#### State Variables

```solidity
mapping(address => bool) public isIssuer;              // Issuer role tracker
mapping(address => bool) public isVerifier;            // Verifier role tracker
mapping(string => Document) private documents;         // Hash → Document data
mapping(address => string[]) private ownerDocs;        // Owner → Document hashes
mapping(string => string) private idToHash;            // Document ID → Hash
```

#### Document Struct

```solidity
struct Document {
  string documentHash;       // File hash (SHA-256 or keccak256)
  address owner;             // Document owner address
  address registeredBy;      // Address that registered (may differ from owner)
  uint256 timestamp;         // Registration block timestamp
  string documentName;       // Human-readable name
  string documentType;       // Type: "pdf", "image", etc.
  string documentId;         // Generated ID: "CL-" + 6-char hex
  bool isRevoked;            // Revocation status
  bool isInstitutional;      // True if registered via issuer (registerOnBehalf)
  string ipfsCID;            // IPFS content identifier for optional storage
}
```

#### Functions (10 Total)

**1. `registerDocument(hash, name, type, ipfsCID)` → void**
- **Access**: Public, anyone can call
- **Guards**: `nonReentrant`, `whenNotPaused`
- **Purpose**: User registers their own document
- **Parameters**:
  - `hash` (string): File hash to register
  - `name` (string): Human-readable name
  - `type` (string): Document type (e.g., "pdf")
  - `ipfsCID` (string): Optional IPFS CID for off-chain storage
- **Behavior**:
  - Generates unique documentId: `"CL-" + first 6 hex chars of keccak256(hash + sender + timestamp)`
  - Sets `owner = msg.sender`, `registeredBy = msg.sender`
  - Sets `isInstitutional = false`
  - Stores in `documents[hash]`, appends to `ownerDocs[sender]`, indexes by ID
  - Emits `DocumentRegistered(hash, owner, timestamp, documentId)`
- **Reverts**: 
  - If hash is empty
  - If hash already registered

**2. `registerOnBehalf(hash, name, type, ipfsCID, actualOwner)` → void**
- **Access**: Public, only issuers
- **Guards**: `onlyIssuer`, `nonReentrant`, `whenNotPaused`
- **Purpose**: Issuer registers a document on behalf of another user (institutional)
- **Parameters**: Same as `registerDocument` + `actualOwner` (address)
- **Behavior**: 
  - Similar to `registerDocument` but:
    - `owner = actualOwner`
    - `registeredBy = msg.sender` (the issuer)
    - `isInstitutional = true`
- **Reverts**: Same as above + if actualOwner is 0x0

**3. `verifyDocument(hash)` → (bool, bool, address, uint256, string, string, string, string)**
- **Access**: Public view, anyone can call (gas-efficient)
- **Purpose**: Query document existence and status
- **Returns**: Tuple of 8 values:
  1. `exists` (bool) — Document found in registry
  2. `isRevokedFlag` (bool) — True if document was revoked
  3. `ownerAddr` (address) — Document owner
  4. `timestamp` (uint256) — Registration time
  5. `name` (string) — Document name
  6. `docType` (string) — Document type
  7. `docId` (string) — Generated CL- ID
  8. `ipfsCID` (string) — IPFS reference
- **Behavior**: 
  - Returns (false, false, 0x0, 0, "", "", "", "") if hash not found
  - Returns full data if found (even if revoked)

**4. `revokeDocument(hash)` → void**
- **Access**: Public
- **Purpose**: Document owner revokes their own document
- **Behavior**:
  - Sets `documents[hash].isRevoked = true`
  - Emits `DocumentRevoked(hash, owner, timestamp)`
- **Reverts**: 
  - If document not found
  - If caller is not the document owner

**5. `getDocumentsByOwner(owner)` → string[]**
- **Access**: Public view
- **Purpose**: Get all document hashes owned by an address
- **Returns**: Array of hashes registered to that owner
- **Gas**: O(1) lookup into ownerDocs mapping

**6. `getDocumentById(docId)` → Document**
- **Access**: Public view
- **Purpose**: Look up full document by generated ID
- **Returns**: Complete Document struct
- **Behavior**: Uses idToHash to convert ID → hash, then returns documents[hash]

**7. `grantIssuerRole(account)` → void**
- **Access**: Public, only owner (contract deployer)
- **Purpose**: Authorize an address to call `registerOnBehalf`
- **Behavior**: Sets `isIssuer[account] = true`

**8. `revokeIssuerRole(account)` → void**
- **Access**: Public, only owner
- **Purpose**: Remove issuer authorization
- **Behavior**: Sets `isIssuer[account] = false`

**9. `pause()` → void**
- **Access**: Public, only owner
- **Purpose**: Emergency pause; blocks all registration calls
- **Behavior**: Calls inherited `_pause()` from Pausable

**10. `unpause()` → void**
- **Access**: Public, only owner
- **Purpose**: Resume normal operation after pause
- **Behavior**: Calls inherited `_unpause()` from Pausable

#### Events

```solidity
event DocumentRegistered(
  string indexed hash, 
  address indexed owner, 
  uint256 timestamp, 
  string documentId
);  // Emitted when document is registered

event DocumentRevoked(
  string indexed hash, 
  address indexed owner, 
  uint256 timestamp
);  // Emitted when document is revoked

event DocumentVerified(
  string indexed hash, 
  address indexed verifier, 
  uint256 timestamp
);  // Emitted when document is verified (optional, not called in core functions)
```

#### Modifiers

```solidity
modifier onlyIssuer() {
  require(isIssuer[msg.sender], "Not an authorized issuer");
  _;
}  // Ensures caller has issuer role
```

---

## Backend API Layer

### File: `backend/server.js`

Express application entry point.

```javascript
const app = express();

// CORS enabled for frontend at http://localhost:5173
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());

// Health check endpoint
GET /health
Response: { status: "ok", timestamp: "ISO-8601" }

// Document routes mounted at /api/documents
app.use('/api/documents', documentsRouter);

// Admin routes mounted at /api/admin (requires API key)
app.use('/api/admin', adminRouter);

// Global error handler
app.use((err, req, res, next) => { ... });

// Listen on PORT (default 4000)
```

---

### File: `backend/config/db.js`

MongoDB connection helper using Mongoose.

```javascript
const connect = async () => {
  await mongoose.connect(process.env.MONGODB_URI, {...});
  console.log('MongoDB connected');
}
```

**Behavior**:
- Reads `MONGODB_URI` from env
- Connects to MongoDB Atlas or local Mongo instance
- Logs success or exits process on failure (code 1)

---

### File: `backend/models/VerificationLog.js`

Mongoose schema for audit logging.

#### VerificationLog Schema

```javascript
{
  documentHash: {
    type: String,
    required: true,
    index: true  // Fast queries by hash
  },
  documentId: {
    type: String  // Generated CL- ID from contract
  },
  verifierAddress: {
    type: String  // Ethereum address that verified
  },
  verifierIP: {
    type: String  // IP address for audit trail
  },
  result: {
    type: String,
    enum: ['valid', 'tampered', 'not_found', 'revoked'],
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true  // Fast time-range queries
  },
  network: {
    type: String,
    default: 'polygon-amoy'
  },
  blockNumber: {
    type: Number  // Optional: block number of verification tx
  },
  txHash: {
    type: String  // Optional: blockchain tx hash
  }
}
```

---

### File: `backend/middleware/apiKey.js`

Simple API key authentication middleware.

```javascript
const requireApiKey = (req, res, next) => {
  const key = req.headers['x-api-key'];
  if (process.env.BACKEND_API_KEY && key === process.env.BACKEND_API_KEY) {
    return next();
  }
  return res.status(401).json({ error: 'Unauthorized' });
}
```

**Usage**: Applied to all `/api/admin` routes.

---

### File: `backend/routes/documents.js`

Document verification and notification endpoints.

#### POST `/api/documents/log-verification`

Log a verification result (called after frontend verifies a document on blockchain).

**Request Body**:
```json
{
  "documentHash": "0xabc123...",
  "documentId": "CL-abc123",
  "verifierAddress": "0xUser...",
  "result": "valid",
  "blockNumber": 12345678,
  "txHash": "0xtx...",
  "verifierIP": "192.168.1.1"
}
```

**Response**:
```json
{ "success": true, "id": "mongo-doc-id" }
```

**Status**: 201 on success, 500 on error.

---

#### GET `/api/documents/history/:hash`

Retrieve verification history for a specific document hash.

**Parameters**:
- `hash` (path): Document file hash

**Response**:
```json
{
  "hash": "0xabc123...",
  "totalVerifications": 42,
  "logs": [
    {
      "_id": "...",
      "documentHash": "0xabc123...",
      "result": "valid",
      "timestamp": "2026-05-14T10:30:00Z",
      "verifierAddress": "0xUser...",
      ...
    }
  ]
}
```

**Status**: 200 on success, 500 on error.

---

#### GET `/api/documents/recent`

Get the 20 most recent verification logs across all documents.

**Response**:
```json
[
  {
    "_id": "...",
    "documentHash": "0xabc123...",
    "documentId": "CL-abc123",
    "result": "valid",
    "timestamp": "2026-05-14T10:30:00Z",
    ...
  }
]
```

---

#### POST `/api/documents/send-notification`

Send email notification of verification result.

**Request Body**:
```json
{
  "to": "user@example.com",
  "documentId": "CL-abc123",
  "result": "valid",
  "documentName": "MyDocument.pdf"
}
```

**Response**:
```json
{ "success": true }
```

or (if email not configured):
```json
{ "success": false, "error": "Email not configured" }
```

---

### File: `backend/routes/admin.js`

Admin statistics and activity endpoints (requires API key).

All routes require `x-api-key` header matching `process.env.BACKEND_API_KEY`.

#### GET `/api/admin/stats`

Get aggregated verification statistics.

**Response**:
```json
{
  "totalVerifications": 1250,
  "verifiedToday": 45,
  "tamperedCount": 3,
  "notFoundCount": 12
}
```

---

#### GET `/api/admin/recent-activity`

Get last 50 verification logs, newest first.

**Response**:
```json
[
  {
    "_id": "...",
    "documentHash": "0xabc123...",
    "result": "valid",
    "timestamp": "2026-05-14T10:30:00Z",
    ...
  }
]
```

---

### File: `backend/.env.example`

Backend environment template.

```env
PORT=4000                                    # Express listen port
MONGODB_URI=mongodb+srv://...                # MongoDB Atlas connection
BACKEND_API_KEY=your-secret-key-here         # API key for admin routes
SMTP_HOST=smtp.gmail.com                     # Email SMTP host
SMTP_PORT=587                                # SMTP port
SMTP_USER=your@email.com                     # Email sender address
SMTP_PASS=your-app-password                  # App-specific password
FRONTEND_URL=http://localhost:5173           # Frontend CORS origin
```

---

## Frontend Layer

### File: `frontend/src/main.jsx`

React application entry point that mounts App.jsx to `#app`.

---

### File: `frontend/src/App.jsx`

Root React component orchestrating routing and layout.

**Structure**:
- Provides routing context (React Router)
- Handles wallet connection state (useWallet hook)
- Renders navigation, pages, and modals
- Coordinates contract interaction (useContract hook)

---

### File: `frontend/src/hooks/useWallet.js`

Custom hook managing Ethereum wallet connection.

**Returns**:
```javascript
{
  address: string | null,           // Connected wallet address
  isConnected: boolean,
  chainId: number | null,
  connect: async () => void,        // Connect wallet
  disconnect: () => void,           // Disconnect
  switchToAmoy: async () => void,   // Switch to Polygon Amoy
}
```

**Behavior**:
- Uses ethers.js to detect window.ethereum (MetaMask, etc.)
- Auto-detects connected wallet on load
- Stores address in component state
- Triggers events on wallet changes

---

### File: `frontend/src/hooks/useContract.js`

Custom hook for smart contract interaction.

**Returns**:
```javascript
{
  contract: ethers.Contract | null,
  registerDocument: async (hash, name, type, cid) => {
    // Returns tx hash
  },
  verifyDocument: async (hash) => {
    // Returns (exists, isRevoked, owner, timestamp, name, type, docId, ipfsCID)
  },
  revokeDocument: async (hash) => {
    // Returns tx hash
  },
  getDocumentsByOwner: async (address) => {
    // Returns string[] of hashes
  },
  getDocumentById: async (docId) => {
    // Returns Document struct
  },
}
```

**Behavior**:
- Reads contract address from `VITE_CONTRACT_ADDRESS` env
- Loads contract ABI from contractConfig
- Uses connected wallet (from useWallet) for transactions
- Handles gas estimation and tx waiting

---

### File: `frontend/src/hooks/useFileHash.js`

Custom hook for computing file hashes.

**Returns**:
```javascript
{
  hashFile: async (file: File) => {
    // Returns hex string: "0x..."
  },
}
```

**Behavior**:
- Uses Web Crypto API to compute SHA-256 of file bytes
- Returns lowercase hex string with "0x" prefix
- Can detect tampering: same file = same hash, modified file = different hash

---

### File: `frontend/src/pages/Register.jsx`

Page for user to register a new document on-chain.

**Form Fields**:
- File upload
- Document name
- Document type (dropdown)
- Optional IPFS CID

**Flow**:
1. User selects file
2. Compute file hash (useFileHash hook)
3. User fills metadata
4. User clicks "Register"
5. Call `registerDocument(hash, name, type, ipfsCID)` via useContract
6. Show tx hash and confirm on blockchain
7. Display generated documentId (CL-...)
8. User can copy/share documentId for verification later

---

### File: `frontend/src/pages/Verify.jsx`

Page for verifying document authenticity.

**Flow**:
1. User uploads file (or pastes hash)
2. Compute hash
3. Call `verifyDocument(hash)` via contract
4. Display result:
   - **Valid**: Document found, not revoked ✅
   - **Revoked**: Document was revoked by owner ⚠️
   - **Tampered**: Hash doesn't match any registered doc 🚨
5. If valid, show owner, registration time, metadata
6. Log verification to backend via `/api/documents/log-verification`
7. Option to email result

---

### File: `frontend/src/pages/Dashboard.jsx`

Personal dashboard showing user's registered documents.

**Features**:
- List of documents registered by connected wallet
- Buttons to view details, revoke, or verify each
- Summary stats (total registered, recent activity)

---

### File: `frontend/src/pages/AuditLog.jsx`

Audit trail of all verification activities.

**Features**:
- Fetches from `/api/documents/recent` (public)
- Shows timestamp, document hash/ID, result, verifier
- Searchable by document ID or hash
- Recent activity feed

---

### File: `frontend/src/pages/Landing.jsx`

Home page with overview and CTA buttons.

---

### File: `frontend/src/components/WalletConnect.jsx`

Reusable wallet connection button/modal.

---

### File: `frontend/src/components/ResultOverlay.jsx`

Modal displaying verification results (valid/tampered/revoked).

---

### File: `frontend/src/components/Sidebar.jsx`

Navigation sidebar with links to pages.

---

### File: `frontend/src/components/StatusBadge.jsx`

Reusable component showing document status (valid, revoked, etc.).

---

### File: `frontend/src/components/TerminalBlock.jsx`

Code/log display component for tx hashes, error messages.

---

### File: `frontend/src/components/DemoModeBanner.jsx`

Optional banner showing demo mode is active (no real blockchain tx).

---

### File: `frontend/src/utils/contractConfig.js`

Contract address and ABI configuration.

```javascript
export const CONTRACT_ADDRESS = process.env.VITE_CONTRACT_ADDRESS;
export const CONTRACT_ABI = [
  // DocumentRegistry ABI (function signatures, events)
];
```

---

### File: `frontend/src/utils/hashFile.js`

Utility function to hash files.

```javascript
export const hashFile = async (file: File): Promise<string> => {
  // Compute SHA-256 of file bytes
  // Return "0x" + hex string
}
```

---

### File: `frontend/src/utils/formatAddress.js`

Utility to shorten Ethereum addresses for display.

```javascript
export const formatAddress = (addr: string): string => {
  // Return "0x1234...5678" (first 6 + last 4 chars)
}
```

---

### File: `frontend/src/utils/demoData.js`

Mock data for demo/testing mode.

---

### File: `frontend/index.html`

HTML entry point; loads Vite dev server or built bundle.

---

### File: `frontend/vite.config.js`

Vite build configuration.

```javascript
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Serves on http://localhost:5173 in dev mode
})
```

---

### File: `frontend/.env.example`

Frontend environment template.

```env
VITE_CONTRACT_ADDRESS=0x...                  # Deployed contract address
VITE_POLYGON_AMOY_RPC=https://rpc-amoy...    # Polygon Amoy RPC endpoint
VITE_BACKEND_URL=http://localhost:4000       # Backend API base URL
```

---

### File: `frontend/package.json`

Frontend-specific dependencies.

```json
{
  "dependencies": {
    "ethers": "^6.16.0",
    "react": "^19.2.6",
    "react-dom": "^19.2.6",
    "react-router-dom": "^7.15.1",
    "qrcode.react": "^4.2.0"
  },
  "devDependencies": {
    "vite": "^8.0.12",
    "@vitejs/plugin-react": "^6.0.1",
    "tailwindcss": "^4.3.0",
    "@tailwindcss/vite": "^4.3.0",
    "eslint": "^10.3.0"
  }
}
```

---

## How Everything Works

### End-to-End Flow

#### 1. **Document Registration**

User Flow:
```
1. Connect wallet via MetaMask (WalletConnect component)
2. Navigate to Register page
3. Upload PDF/image file
4. Fill in name, type, optional IPFS CID
5. Click "Register"
6. Browser hashes file (SHA-256) → 0xabc123...
7. Frontend calls smart contract: registerDocument(hash, name, type, ipfsCID)
8. User approves MetaMask tx
9. Contract:
   - Validates hash not empty & not already registered
   - Generates documentId: "CL-" + 6-char hex
   - Stores in documents[hash] mapping
   - Adds hash to ownerDocs[sender]
   - Indexes by documentId
   - Emits DocumentRegistered event
10. Frontend waits for tx confirmation
11. Shows success: "Document registered as CL-abc123"
12. User can copy ID for sharing
```

#### 2. **Document Verification**

User Flow:
```
1. Another user (or same user later) navigates to Verify page
2. Uploads same file (or pastes a hash)
3. Browser hashes file → 0xabc123...
4. Frontend calls contract: verifyDocument(hash)
5. Contract returns: (exists, isRevoked, owner, timestamp, name, type, docId, ipfsCID)
6. Frontend checks:
   - If exists=false → Result: "Not Found" (File never registered)
   - If exists=true && isRevoked=true → Result: "Revoked" (Owner revoked it)
   - If exists=true && isRevoked=false → Result: "Valid" (Authentic)
7. Frontend logs result to backend: POST /api/documents/log-verification
8. Backend stores VerificationLog in MongoDB
9. Optional: Backend sends email notification
10. Frontend displays result with owner info, timestamp, icon
```

#### 3. **Tampering Detection**

User Flow:
```
1. Attacker modifies original PDF (adds/deletes text)
2. User uploads modified file to Verify page
3. Frontend computes hash → 0xdef456... (DIFFERENT from original)
4. Calls verifyDocument(0xdef456...)
5. Contract returns exists=false (hash never registered)
6. Result: "File Tampered!" or "Not Found"
7. User can then upload original file again for comparison
8. Backend logs: result: 'tampered'
```

#### 4. **Revocation**

User Flow:
```
1. Document owner navigates to Dashboard
2. Sees their registered documents
3. Clicks "Revoke" on a document
4. Frontend calls contract: revokeDocument(hash)
5. Contract validates msg.sender is owner
6. Sets documents[hash].isRevoked = true
7. Emits DocumentRevoked event
8. Now when anyone verifies this hash:
   - verifyDocument returns isRevoked=true
   - Result shown as "Revoked"
```

---

### Data Flow Diagram

```
User (Browser)
    ↓
Frontend (React/Vite) [localhost:5173]
    ├─→ Wallet Connection (MetaMask)
    ├─→ File Hashing (Web Crypto)
    ├─→ Contract Calls (ethers.js)
    │    ↓
    │    Smart Contract (Polygon Amoy)
    │    DocumentRegistry.sol
    │    • Store documents
    │    • Issue roles
    │    • Manage revocation
    │    • Emit events
    │
    └─→ Backend API (Express) [localhost:4000]
         ├─→ Log verification results
         ├─→ MongoDB (Store audit logs)
         ├─→ Nodemailer (Send emails)
         └─→ Admin stats endpoint
```

---

### Contract State During Lifecycle

```
Registration:
  Input:  registerDocument("0xabc123", "Report.pdf", "pdf", "Qm...")
  After:  documents["0xabc123"] = {
            documentHash: "0xabc123",
            owner: 0xAlice,
            registeredBy: 0xAlice,
            timestamp: 1715769000,
            documentName: "Report.pdf",
            documentType: "pdf",
            documentId: "CL-a1b2c3",
            isRevoked: false,
            isInstitutional: false,
            ipfsCID: "Qm..."
          }
          ownerDocs[0xAlice] = ["0xabc123"]
          idToHash["CL-a1b2c3"] = "0xabc123"

Verification (Owner queries):
  Call:   verifyDocument("0xabc123")
  Return: (true, false, 0xAlice, 1715769000, "Report.pdf", "pdf", "CL-a1b2c3", "Qm...")

Revocation:
  Call:   revokeDocument("0xabc123")
  After:  documents["0xabc123"].isRevoked = true

Verification (After revocation):
  Call:   verifyDocument("0xabc123")
  Return: (true, true, 0xAlice, 1715769000, "Report.pdf", "pdf", "CL-a1b2c3", "Qm...")
```

---

## Setup & Installation

### Prerequisites
- Node.js 18+
- npm or yarn
- MetaMask or similar Web3 wallet
- MongoDB Atlas account (for backend)
- MATIC on Polygon Amoy (from [faucet](https://faucet.polygon.technology))

### Step 1: Clone & Install Root Dependencies

```bash
cd "CyberLedger"
npm install --legacy-peer-deps
```

### Step 2: Install Smart Contract Dependencies

Already installed in Step 1. Includes Hardhat, ethers, OpenZeppelin contracts.

### Step 3: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 4: Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### Step 5: Configure Environment Files

**Root `.env` (blockchain):**
```bash
cp .env.example .env
# Fill in:
PRIVATE_KEY=your-private-key-from-metamask
POLYGON_AMOY_RPC=https://rpc-amoy.polygon.technology
```

**Backend `backend/.env`:**
```bash
cp .env.example .env
# Fill in:
PORT=4000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/cyberledger
BACKEND_API_KEY=generate-a-random-key
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@gmail.com
SMTP_PASS=your-app-password
FRONTEND_URL=http://localhost:5173
```

**Frontend `frontend/.env`:**
```bash
cp .env.example .env
# Will be filled after contract deployment:
VITE_CONTRACT_ADDRESS=0x...
VITE_POLYGON_AMOY_RPC=https://rpc-amoy.polygon.technology
VITE_BACKEND_URL=http://localhost:4000
```

---

## Running the System

### Option 1: Development Mode (Full Stack)

**Terminal 1: Deploy Contract & Run Tests**
```bash
# From project root
npm run compile          # Compile Solidity
npm run test             # Run 16 tests
npm run deploy:amoy      # Deploy to Polygon Amoy
```

After deployment, copy the contract address and paste into `frontend/.env`:
```env
VITE_CONTRACT_ADDRESS=0x1234567890...
```

**Terminal 2: Backend Server**
```bash
cd backend
npm install              # First time only
node server.js           # Starts on http://localhost:4000
```

Visit `http://localhost:4000/health` to confirm backend is running.

**Terminal 3: Frontend Dev Server**
```bash
cd frontend
npm run dev              # Starts on http://localhost:5173
```

### Option 2: Build for Production

**Smart Contract:**
```bash
npm run compile
npm run deploy:amoy
```

**Frontend:**
```bash
cd frontend
npm run build            # Creates dist/
npm run preview          # Preview production build locally
```

**Backend:**
```bash
cd backend
npm install
node server.js           # Or deploy to Heroku/Railway/etc
```

---

## File Reference

### Key Files by Purpose

| Purpose | File | Language |
|---------|------|----------|
| Main contract logic | `contracts/DocumentRegistry.sol` | Solidity |
| Deployment automation | `scripts/deploy.js` | JavaScript |
| Contract tests | `test/DocumentRegistry.test.cjs` | JavaScript/Chai |
| Hardhat config | `hardhat.config.cjs` | JavaScript |
| Backend entry | `backend/server.js` | JavaScript/Express |
| MongoDB schema | `backend/models/VerificationLog.js` | JavaScript/Mongoose |
| Document routes | `backend/routes/documents.js` | JavaScript |
| Admin routes | `backend/routes/admin.js` | JavaScript |
| React root | `frontend/src/App.jsx` | React/JSX |
| Wallet hook | `frontend/src/hooks/useWallet.js` | React |
| Contract hook | `frontend/src/hooks/useContract.js` | React |
| Register page | `frontend/src/pages/Register.jsx` | React |
| Verify page | `frontend/src/pages/Verify.jsx` | React |
| Vite config | `frontend/vite.config.js` | JavaScript |

---

## Architecture Summary

```
User (Browser)
    ↓
Frontend (React/Vite) [localhost:5173]
    ├─→ Wallet Connection (MetaMask)
    ├─→ File Hashing (Web Crypto)
    ├─→ Contract Calls (ethers.js)
    │    ↓
    │    Smart Contract (Polygon Amoy)
    │    DocumentRegistry.sol
    │    • Store documents
    │    • Issue roles
    │    • Manage revocation
    │    • Emit events
    │
    └─→ Backend API (Express) [localhost:4000]
         ├─→ Log verification results
         ├─→ MongoDB (Store audit logs)
         ├─→ Nodemailer (Send emails)
         └─→ Admin stats endpoint
```

---

## Next Steps for Hackathon

1. **Deploy Contract**: `npm run deploy:amoy` (ensure .env has PRIVATE_KEY & POLYGON_AMOY_RPC)
2. **Update Frontend Config**: Copy contract address to `frontend/.env`
3. **Start Backend**: `cd backend && node server.js`
4. **Start Frontend**: `cd frontend && npm run dev`
5. **Test Full Loop**: Register doc → Verify → Check logs → Revoke

---

## Support

- **Hardhat Docs**: https://hardhat.org/docs
- **ethers.js Docs**: https://docs.ethers.org/v6/
- **React Docs**: https://react.dev
- **Express Docs**: https://expressjs.com
- **Polygon Amoy Faucet**: https://faucet.polygon.technology

---

**Build date**: May 14, 2026  
**CyberLedger** — Secure, Transparent, Immutable Document Authentication
