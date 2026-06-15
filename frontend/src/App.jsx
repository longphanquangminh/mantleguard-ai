import { useState, useCallback } from "react";
import { BrowserProvider, Contract, keccak256, toUtf8Bytes, formatEther } from "ethers";
import contractCfg from "./contract.json";
import { MANTLE_SEPOLIA, ABI, runAIAnalysis } from "./aiEngine";

export default function App() {
  const [account, setAccount] = useState(null);
  const [target, setTarget] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [txHash, setTxHash] = useState(null);
  const [recordId, setRecordId] = useState(null);

  const connect = useCallback(async () => {
    if (!window.ethereum) {
      setStatus("Install MetaMask first");
      return;
    }
    try {
      const provider = new BrowserProvider(window.ethereum);
      await provider.send("wallet_switchEthereumChain", [{ chainId: MANTLE_SEPOLIA.chainIdHex }]).catch(async () => {
        await provider.send("wallet_addEthereumChain", [{
          chainId: MANTLE_SEPOLIA.chainIdHex,
          chainName: MANTLE_SEPOLIA.name,
          rpcUrls: [MANTLE_SEPOLIA.rpc],
          blockExplorerUrls: [MANTLE_SEPOLIA.explorer],
          nativeCurrency: { name: "MNT", symbol: "MNT", decimals: 18 },
        }]);
      });
      const signer = await provider.getSigner();
      const addr = await signer.getAddress();
      const bal = await provider.getBalance(addr);
      setAccount({ address: addr, balance: formatEther(bal) });
      setStatus("Connected to Mantle Sepolia");
    } catch (e) {
      setStatus(e.shortMessage || e.message);
    }
  }, []);

  const audit = useCallback(async () => {
    if (!account) return setStatus("Connect wallet first");
    if (!/^0x[a-fA-F0-9]{40}$/.test(target)) return setStatus("Enter valid contract address");

    const guardAddr = contractCfg.address;
    if (!guardAddr || guardAddr === "DEPLOY_AND_REPLACE") {
      return setStatus("Deploy contract first — see README");
    }

    setLoading(true);
    setResult(null);
    setTxHash(null);
    setRecordId(null);
    setStatus("AI agent analyzing bytecode on Mantle...");

    try {
      const provider = new BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const bytecode = await provider.getCode(target);
      const analysis = await runAIAnalysis(target, bytecode);
      setResult(analysis);
      setStatus("Writing AI inference on-chain...");

      const guard = new Contract(guardAddr, ABI, signer);
      const hash = keccak256(toUtf8Bytes(analysis.fullReport));
      const tx = await guard.recordAIAudit(target, hash, analysis.riskScore, analysis.summary);
      setStatus("Confirming transaction...");
      const receipt = await tx.wait();

      const iface = guard.interface;
      let id = null;
      for (const log of receipt.logs) {
        try {
          const parsed = iface.parseLog(log);
          if (parsed?.name === "AIAuditRecorded") {
            id = Number(parsed.args.recordId);
            break;
          }
        } catch { /* skip */ }
      }

      setTxHash(receipt.hash);
      setRecordId(id);
      setStatus("Audit recorded on Mantle ✓");
    } catch (e) {
      setStatus(e.shortMessage || e.reason || e.message);
    } finally {
      setLoading(false);
    }
  }, [account, target]);

  return (
    <div className="app">
      <header className="header">
        <div className="logo">
          <span className="logo-icon">🛡</span>
          <div>
            <h1>MantleGuard AI</h1>
            <p>AI DevTools · Mantle Turing Test Hackathon 2026</p>
          </div>
        </div>
        <button className="btn btn-outline" onClick={connect}>
          {account ? `${account.address.slice(0, 6)}…${account.address.slice(-4)}` : "Connect Wallet"}
        </button>
      </header>

      <main className="main">
        <section className="hero">
          <h2>AI-Powered Contract Audit for Mantle</h2>
          <p>
            Autonomous agent scans contract bytecode, computes risk score, and permanently records
            the AI inference on Mantle Sepolia — verifiable on-chain benchmarking.
          </p>
        </section>

        <section className="card">
          <label>Target Contract Address (Mantle)</label>
          <input
            type="text"
            placeholder="0x..."
            value={target}
            onChange={(e) => setTarget(e.target.value.trim())}
          />
          <button className="btn btn-primary" onClick={audit} disabled={loading}>
            {loading ? "Running AI Audit..." : "Run AI Audit → Record On-Chain"}
          </button>
          {status && <p className="status">{status}</p>}
        </section>

        {result && (
          <section className="card results">
            <h3>AI Analysis Result</h3>
            <div className="risk-meter">
              <span>Risk Score</span>
              <div className="meter-bar">
                <div className="meter-fill" style={{ width: `${result.riskScore}%`, background: result.riskScore > 60 ? "#ef4444" : result.riskScore > 30 ? "#f59e0b" : "#10b981" }} />
              </div>
              <strong>{result.riskScore}/100</strong>
            </div>
            <ul className="findings">
              {result.findings.map((f, i) => (
                <li key={i} className={`sev-${f.severity}`}>{f.message}</li>
              ))}
            </ul>
          </section>
        )}

        {(txHash || recordId !== null) && (
          <section className="card onchain">
            <h3>On-Chain Proof (Mantle)</h3>
            {recordId !== null && <p>Record ID: <code>#{recordId}</code></p>}
            {txHash && (
              <p>
                Tx:{" "}
                <a href={`${MANTLE_SEPOLIA.explorer}/tx/${txHash}`} target="_blank" rel="noreferrer">
                  {txHash.slice(0, 18)}…
                </a>
              </p>
            )}
            <p>
              Contract:{" "}
              <a href={`${MANTLE_SEPOLIA.explorer}/address/${contractCfg.address}`} target="_blank" rel="noreferrer">
                {contractCfg.address}
              </a>
            </p>
          </section>
        )}

        <section className="features">
          <div className="feat"><strong>AI × On-chain</strong><span>Inference hash stored permanently</span></div>
          <div className="feat"><strong>Mantle Native</strong><span>Sepolia testnet deployment</span></div>
          <div className="feat"><strong>DevTools Track</strong><span>Audit assistant for builders</span></div>
        </section>
      </main>

      <footer>
        Built for Mantle Turing Test Hackathon 2026 · Track: AI DevTools · #MantleAIHackathon
      </footer>
    </div>
  );
}
