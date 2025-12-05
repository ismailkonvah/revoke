import { useState } from 'react';
import { ethers } from 'ethers';

const erc20Abi = [
  "function allowance(address owner, address spender) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)"
];

export function RevokeAllowance() {
  const [tokenAddress, setTokenAddress] = useState('');
  const [spenderAddress, setSpenderAddress] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRevoke = async () => {
    if (!tokenAddress || !spenderAddress) {
      setStatus('Please enter both addresses');
      return;
    }

    setLoading(true);
    setStatus('Connecting...');

    try {
      if (!(window as any).ethereum) {
        throw new Error("No crypto wallet found. Please install MetaMask.");
      }

      const provider = new ethers.BrowserProvider((window as any).ethereum);
      const signer = await provider.getSigner();
      const owner = await signer.getAddress();

      const token = new ethers.Contract(tokenAddress, erc20Abi, signer);

      setStatus('Checking allowance...');
      const current = await token.allowance(owner, spenderAddress);
      console.log("Current allowance:", current.toString());

      if (current === 0n) {
        setStatus('Allowance is already 0. Nothing to revoke.');
        setLoading(false);
        return;
      }

      setStatus('Sending revocation transaction...');
      const tx = await token.approve(spenderAddress, 0);
      console.log("Sent tx:", tx.hash);
      
      setStatus(`Transaction sent: ${tx.hash}. Waiting for confirmation...`);
      await tx.wait();
      
      setStatus('Revoked successfully!');
    } catch (error: any) {
      console.error(error);
      setStatus(`Error: ${error.message || error}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>Revoke ERC20 Allowance</h2>
      <div className="form-group">
        <label>Token Address:</label>
        <input 
          type="text" 
          placeholder="0x..." 
          value={tokenAddress}
          onChange={(e) => setTokenAddress(e.target.value)}
        />
      </div>
      <div className="form-group">
        <label>Spender Address:</label>
        <input 
          type="text" 
          placeholder="0x..." 
          value={spenderAddress}
          onChange={(e) => setSpenderAddress(e.target.value)}
        />
      </div>
      <button onClick={handleRevoke} disabled={loading}>
        {loading ? 'Processing...' : 'Revoke Allowance'}
      </button>
      {status && <p className="status">{status}</p>}
    </div>
  );
}
