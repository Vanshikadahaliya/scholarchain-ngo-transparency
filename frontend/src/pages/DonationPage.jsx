import { useState } from "react";
import axios from "axios";
import { ethers } from "ethers";
import { useWeb3 } from "../state/Web3Context";
import { useAuth } from "../state/AuthContext";

export default function DonationPage() {
  const [amount, setAmount] = useState("");
  const [txHash, setTxHash] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { contract, signer, account, connectWallet } = useWeb3();
  const { token } = useAuth();

  const handleDonate = async (e) => {
    e.preventDefault();
    setError(null);
    if (!contract || !signer) {
      await connectWallet();
      return;
    }
    try {
      setLoading(true);
      const tx = await contract.connect(signer).donate({
        value: ethers.parseEther(String(amount))
      });
      const receipt = await tx.wait();
      setTxHash(receipt.transactionHash);

      await axios.post(
        `${import.meta.env.VITE_API_URL}/donate`,
        {
          amount: Number(amount),
          blockchainTxHash: receipt.transactionHash,
          donorWalletAddress: account
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
    } catch (err) {
      console.error(err);
      setError(err.message || "Donation failed");
    } finally {
      setLoading(false);
    }
  };

  const etherscanBase = import.meta.env.VITE_ETHERSCAN_BASE_URL;

  return (
    <div className="card">
      <h2>Donate to Scholarship Fund</h2>
      <form onSubmit={handleDonate}>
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
          {loading ? "Processing..." : "Donate via MetaMask"}
        </button>
      </form>
      {txHash && (
        <div className="tx-hash">
          <span>Transaction Hash:</span>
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

