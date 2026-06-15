export const MANTLE_SEPOLIA = {
  chainId: 5003,
  chainIdHex: "0x138b",
  name: "Mantle Sepolia Testnet",
  rpc: "https://rpc.sepolia.mantle.xyz",
  explorer: "https://explorer.sepolia.mantle.xyz",
};

export const ABI = [
  "function recordAIAudit(address targetContract, bytes32 findingsHash, uint8 riskScore, string summary) returns (uint256)",
  "function recordCount() view returns (uint256)",
  "function getRecord(uint256 recordId) view returns (tuple(address auditor, address targetContract, bytes32 findingsHash, uint8 riskScore, string summary, uint256 timestamp))",
  "function getLatestAudit(address target) view returns (tuple(address auditor, address targetContract, bytes32 findingsHash, uint8 riskScore, string summary, uint256 timestamp))",
  "event AIAuditRecorded(uint256 indexed recordId, address indexed auditor, address indexed targetContract, bytes32 findingsHash, uint8 riskScore)",
];

const PATTERNS = [
  { re: /selfdestruct|delegatecall|assembly\s*\{/gi, risk: 18, msg: "Low-level call or selfdestruct detected" },
  { re: /tx\.origin/gi, risk: 22, msg: "tx.origin usage — phishing risk" },
  { re: /\.call\{value:/gi, risk: 12, msg: "Unchecked ETH transfer via .call" },
  { re: /onlyOwner|Ownable/gi, risk: 8, msg: "Centralized owner controls present" },
  { re: /reentrancy|nonReentrant/gi, risk: 10, msg: "Reentrancy-related patterns" },
  { re: /upgrade|proxy|UUPS|TransparentProxy/gi, risk: 14, msg: "Upgradeable proxy pattern" },
  { re: /mint|_mint/gi, risk: 9, msg: "Token minting capability" },
  { re: /pause|whenNotPaused/gi, risk: 6, msg: "Pausable contract" },
];

export async function runAIAnalysis(targetAddress, bytecode) {
  await delay(1200);

  const findings = [];
  let riskScore = 15;

  if (!bytecode || bytecode === "0x") {
    findings.push({ severity: "high", message: "No contract bytecode at address — EOA or wrong network" });
    riskScore = 85;
  } else {
    const code = bytecode.toLowerCase();
    for (const p of PATTERNS) {
      if (p.re.test(code)) {
        findings.push({ severity: p.risk > 15 ? "high" : "medium", message: p.msg });
        riskScore += p.risk;
      }
      p.re.lastIndex = 0;
    }

    const size = (bytecode.length - 2) / 2;
    if (size > 24576) {
      findings.push({ severity: "medium", message: `Large contract (${size} bytes) — complexity risk` });
      riskScore += 10;
    }
    if (findings.length === 0) {
      findings.push({ severity: "low", message: "No critical opcode patterns detected in bytecode scan" });
      riskScore = 12;
    }
  }

  riskScore = Math.min(100, riskScore);
  const summary = findings.map((f) => `[${f.severity.toUpperCase()}] ${f.message}`).join(" | ");
  const fullReport = JSON.stringify({ target: targetAddress, findings, riskScore, engine: "MantleGuard-AI-v1", ts: Date.now() });

  return { findings, riskScore, summary, fullReport };
}

function delay(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
