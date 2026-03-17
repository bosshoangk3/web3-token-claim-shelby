import { useState } from "react";
import { ethers } from "ethers";

const CONTRACT_ADDRESS = "0xYourContractAddressHere";

const ABI = [
  "function claim() public",
  "function getClaimable(address user) public view returns (uint256)"
];

function App() {
  const [account, setAccount] = useState(null);
  const [amount, setAmount] = useState("0");
  const [loading, setLoading] = useState(false);

  async function connectWallet() {
    if (!window.ethereum) return alert("Install MetaMask");

    const provider = new ethers.BrowserProvider(window.ethereum);
    const accounts = await provider.send("eth_requestAccounts", []);
    setAccount(accounts[0]);

    checkClaimable(accounts[0]);
  }

  async function checkClaimable(user) {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);

    const value = await contract.getClaimable(user);
    setAmount(ethers.formatEther(value));
  }

  async function claimToken() {
    setLoading(true);

    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);

    const tx = await contract.claim();
    await tx.wait();

    alert("Claim success!");
    setLoading(false);
  }

  return (
    <div className="h-screen flex items-center justify-center bg-black text-white">
      <div className="p-8 rounded-2xl bg-gray-900 w-[400px] text-center">
        <h1 className="text-2xl mb-4">Token Claim</h1>

        {!account ? (
          <button onClick={connectWallet} className="bg-blue-500 px-4 py-2 rounded">
            Connect Wallet
          </button>
        ) : (
          <>
            <p className="mb-2 text-sm">Wallet: {account}</p>
            <p className="mb-4">Claimable: {amount} TOKEN</p>

            <button
              onClick={claimToken}
              disabled={loading}
              className="bg-green-500 px-4 py-2 rounded"
            >
              {loading ? "Processing..." : "Claim"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default App;
