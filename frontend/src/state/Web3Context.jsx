import { createContext, useContext, useState, useEffect } from "react";
import { ethers } from "ethers";
import contractJson from "../../../smart-contract/artifacts/contracts/ScholarshipFund.sol/ScholarshipFund.json";

const Web3Context = createContext(null);

export const Web3Provider = ({ children }) => {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [account, setAccount] = useState(null);
  const [contract, setContract] = useState(null);

  useEffect(() => {
    if (window.ethereum && provider && !contract) {
      const contractAddress = import.meta.env.VITE_CONTRACT_ADDRESS;
      if (!contractAddress) return;
      const instance = new ethers.Contract(
        contractAddress,
        contractJson.abi,
        signer || provider
      );
      setContract(instance);
    }
  }, [provider, signer, contract]);

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("MetaMask not found");
      return;
    }

    const web3Provider = new ethers.BrowserProvider(window.ethereum);
    await web3Provider.send("eth_requestAccounts", []);
    const web3Signer = await web3Provider.getSigner();
    const addr = await web3Signer.getAddress();

    setProvider(web3Provider);
    setSigner(web3Signer);
    setAccount(addr);
  };

  return (
    <Web3Context.Provider value={{ provider, signer, account, contract, connectWallet }}>
      {children}
    </Web3Context.Provider>
  );
};

export const useWeb3 = () => useContext(Web3Context);

