import { useState } from "react";
import axios from "axios";
import { useAuth } from "../state/AuthContext";

export default function AllocationPage() {
  const [studentId, setStudentId] = useState("");
  const [amount, setAmount] = useState("");
  const [txHash, setTxHash] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { token } = useAuth();

  const handleAllocate = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      setLoading(true);
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/allocate`,
        { studentId, amount: Number(amount) },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setTxHash(res.data.blockchainTxHash);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Allocation failed");
    } finally {
      setLoading(false);
    }
  };

  const etherscanBase = import.meta.env.VITE_ETHERSCAN_BASE_URL;

  return (
    <div className="card">
      <h2>Allocate Scholarship (Admin)</h2>
      <form onSubmit={handleAllocate}>
        <input
          type="text"
          placeholder="Student ID"
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          required
        />
        <input
          type="number"
          min="0"
          step="0.01"
          placeholder="Amount in ETH"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
        {error && <div className="error">{error}</div>}
        <button type="submit" disabled={loading}>
          {loading ? "Allocating..." : "Allocate Scholarship"}
        </button>
      </form>
      {txHash && (
        <div className="tx-hash">
          <span>On-chain Allocation Tx:</span>
          {etherscanBase ? (
            <a
              href={`${etherscanBase}/tx/${txHash}`}
              target="_blank"
              rel="noreferrer"
            >
              {txHash}
            </a>
          ) : (
            <code>{txHash}</code>
          )}
        </div>
      )}
    </div>
  );
}

