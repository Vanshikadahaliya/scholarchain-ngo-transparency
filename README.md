## NGO Scholarship Fund Transparency System

This project is a **blockchain-based transparency and audit system** for NGO scholarship funds. Donations are received on-chain, allocations are logged on-chain, and all off-chain data is stored in MongoDB with a role-based web dashboard.

Tech stack:
- **Smart contract**: Solidity, Hardhat, ethers.js
- **Backend**: Node.js, Express.js, MongoDB, JWT, role-based auth
- **Frontend**: React (Vite), MetaMask, ethers.js

### Folder structure

- `smart-contract/` – Hardhat project with `ScholarshipFund` contract
- `backend/` – Express API + MongoDB + JWT + ethers integration
- `frontend/` – React app with role-based dashboards and MetaMask integration

### 1. Smart contract & Hardhat

Contract: `smart-contract/contracts/ScholarshipFund.sol`
- Stores NGO admin address
- `donate()` payable function tracking `totalDonations`
- `allocateScholarship(studentId, amount)` restricted to admin
- `Allocation` struct and on-chain array
- Events: `DonationReceived`, `ScholarshipAllocated`

Hardhat config: `smart-contract/hardhat.config.js`

**Install & compile**

```bash
cd smart-contract
npm install
npx hardhat compile
```

**Run Hardhat local node**

```bash
npx hardhat node
```

**Deploy to local Hardhat network**

In another terminal:

```bash
cd smart-contract
npx hardhat run scripts/deploy.js --network localhost
```

Copy the printed contract address and use it in backend/frontend configs.

### 2. Backend API (Node + Express + MongoDB + ethers)

Env example: `backend/.env.example`

Required vars:
- `MONGO_URI`
- `JWT_SECRET`
- `PORT`
- `RPC_URL` (e.g. Hardhat `http://127.0.0.1:8545`)
- `CONTRACT_ADDRESS` (from deployment)
- `NGO_ADMIN_PRIVATE_KEY` (admin signer for `allocateScholarship`)

**Install & run**

```bash
cd backend
npm install
cp .env.example .env   # then edit values
npm run dev
```

API base URL (default): `http://localhost:5000/api`

**Core models**
- `User` – role-based user (`admin`, `staff`, `student`, `donor`)
- `Student` – student metadata and document URLs (off-chain)
- `Scholarship` – allocations with on-chain tx hash
- `Donation` – donation records with on-chain tx hash

**Auth & roles**
- `POST /auth/register` – create user (returns JWT)
- `POST /auth/login` – login (returns JWT)
- JWT middleware attaches `req.user`
- Role middleware restricts endpoints by role

**Key APIs**
- `POST /donate`
  - Roles: `donor`, `admin`
  - Expects body `{ amount, blockchainTxHash, donorWalletAddress }`
  - **Frontend** sends this after MetaMask `donate()` tx is confirmed.
- `POST /allocate`
  - Role: `admin`
  - Body: `{ studentId, amount }` (amount in ETH)
  - Backend uses ethers.js (`blockchainService`) to call
    `allocateScholarship(studentId, amountWei)` on-chain using `NGO_ADMIN_PRIVATE_KEY`
  - Stores returned `transactionHash` in `Scholarship.blockchainTxHash`.
- `GET /dashboard`
  - Returns aggregate totals for donations and allocations.
- `GET /audit-logs`
  - Roles: `admin`, `staff`
  - Returns full donation list and scholarship allocation list.

### 3. Frontend (React + Vite + MetaMask)

Env example (create `frontend/.env`):

```bash
VITE_API_URL=http://localhost:5000/api
VITE_CONTRACT_ADDRESS=0xYourDeployedContractAddress
# Optional, for Etherscan-style links (or your block explorer):
VITE_ETHERSCAN_BASE_URL=https://sepolia.etherscan.io
```

**Install & run**

```bash
cd frontend
npm install
npm run dev
```

App URL (default): `http://localhost:3000`

**Pages & flows**
- **Login / Register**
  - Calls backend `/auth/login` and `/auth/register`
  - Stores JWT + user in localStorage (via `AuthContext`)
- **Dashboard**
  - Role-protected
  - Calls `/dashboard` and shows totals and counts.
- **Donation Page**
  - Roles: `donor`, `admin`
  - Uses `Web3Context` + MetaMask + ethers to:
    1. Call smart contract `donate()` with `value = amount`.
    2. Wait for transaction receipt.
    3. POST to `/donate` with `{ amount, transactionHash, walletAddress }`.
  - Displays transaction hash, with Etherscan link if configured.
- **Student Management Page**
  - Role: `staff`
  - Currently a stub; extend with:
    - Student CRUD operations (backed by `Student` model)
    - Document uploads stored off-chain (e.g. S3/IPFS) with URLs in MongoDB.
- **Allocation Page**
  - Role: `admin`
  - Calls backend `/allocate` which:
    - Invokes on-chain `allocateScholarship(studentId, amountWei)` via ethers.js.
    - Returns `blockchainTxHash` stored in MongoDB.
  - Displays the allocation tx hash with optional Etherscan link.
- **Audit Log Page**
  - Roles: `admin`, `staff`
  - Calls `/audit-logs` and renders:
    - Donation history (amounts + tx hashes)
    - Allocation history (student, amount, status, tx hash)

### 4. How the pieces fit together

- **Donor flow**
  1. Donor registers/logs in and connects MetaMask.
  2. On `DonationPage`, donor enters amount and confirms MetaMask tx calling `donate()`.
  3. After tx is mined, frontend calls `/donate` with tx hash and amount.
  4. Backend stores donation record in MongoDB; blockchain provides immutable log.

- **NGO admin allocation flow**
  1. Admin logs in.
  2. On `AllocationPage`, admin enters `studentId` and allocation amount.
  3. Backend verifies student and calls `allocateScholarship` using NGO admin wallet (server-side ethers.js).
  4. Tx hash from the allocation call is stored with the `Scholarship` record.

- **Students & staff**
  - Staff manage students and documents off-chain (extend `StudentsPage` + backend routes).
  - Students can be given read-only views of their allocation history backed by `Scholarship` data.

### 5. Production notes

- Move secrets (`PRIVATE_KEY`, `JWT_SECRET`, DB creds) into secure secret management (not committed to git).
- Use HTTPS and secure CORS in production.
- Add request validation (e.g. Joi/Zod) and richer logging/error tracking.
- Extend `blockchainService` to optionally verify on-chain donation events against stored tx hashes.

