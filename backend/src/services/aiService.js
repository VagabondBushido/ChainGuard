const SYSTEM_PROMPT = `You are ChainGuard AI, an expert smart contract security auditor specializing in Solidity.
Analyze the provided Solidity code and return ONLY valid JSON with this structure:
{
  "contractName": "string",
  "securityScore": number,
  "summary": "2-3 sentence executive summary",
  "vulnerabilities": [{"severity":"critical|high|medium|low|info","title":"string","description":"string","lineNumber":number|null,"recommendation":"string"}],
  "gasOptimizations": ["string"],
  "bestPractices": ["string"]
}
Focus on reentrancy, access control, tx.origin, selfdestruct, unchecked calls, delegatecall, and gas issues.`;

const VALID_SEVERITIES = ['critical', 'high', 'medium', 'low', 'info'];

function normalizeAnalysis(result) {
  return {
    contractName: result.contractName || 'Unknown',
    securityScore: Math.min(100, Math.max(0, Number(result.securityScore) || 50)),
    summary: result.summary || 'Analysis complete.',
    vulnerabilities: (result.vulnerabilities || []).map((v) => ({
      severity: VALID_SEVERITIES.includes(v.severity?.toLowerCase()) ? v.severity.toLowerCase() : 'info',
      title: v.title || 'Issue',
      description: v.description || '',
      lineNumber: v.lineNumber ?? null,
      recommendation: v.recommendation || '',
    })),
    gasOptimizations: result.gasOptimizations || [],
    bestPractices: result.bestPractices || [],
  };
}

function findLineNumber(sourceCode, pattern) {
  const lines = sourceCode.split('\n');
  for (let i = 0; i < lines.length; i++) {
    if (pattern.test(lines[i])) return i + 1;
  }
  return null;
}

function getStaticAnalysis(sourceCode) {
  const vulnerabilities = [];
  const gasOptimizations = [];
  const bestPractices = [];

  const checks = [
    {
      test: () => /\.call\{value:/.test(sourceCode) && !/nonReentrant|ReentrancyGuard/.test(sourceCode)
        && /balances\[|balance\[|amount|_balance/.test(sourceCode),
      severity: 'critical',
      title: 'Reentrancy Vulnerability',
      description: 'External call may occur before state is updated. An attacker can re-enter and drain funds.',
      pattern: /\.call\{value:/,
      recommendation: 'Follow checks-effects-interactions: update state before external calls. Use OpenZeppelin ReentrancyGuard.',
    },
    {
      test: () => /tx\.origin/.test(sourceCode),
      severity: 'high',
      title: 'tx.origin Used for Authorization',
      description: 'tx.origin is vulnerable to phishing via malicious intermediary contracts.',
      pattern: /tx\.origin/,
      recommendation: 'Use msg.sender instead of tx.origin for access control.',
    },
    {
      test: () => /selfdestruct|suicide/.test(sourceCode),
      severity: 'medium',
      title: 'Selfdestruct Present',
      description: 'Contract can be permanently destroyed, sending remaining ETH to an arbitrary address.',
      pattern: /selfdestruct|suicide/,
      recommendation: 'Remove selfdestruct or restrict with multi-sig + timelock.',
    },
    {
      test: () => /\.delegatecall\(/.test(sourceCode),
      severity: 'critical',
      title: 'Delegatecall Risk',
      description: 'delegatecall executes foreign code in this contract\'s storage context — can overwrite all state.',
      pattern: /\.delegatecall\(/,
      recommendation: 'Avoid delegatecall unless using a trusted, immutable library. Never delegatecall to user-supplied addresses.',
    },
    {
      test: () => /\.call\{/.test(sourceCode) && !/require\s*\(\s*sent|if\s*\(\s*!sent|revert TransferFailed/.test(sourceCode),
      severity: 'high',
      title: 'Unchecked External Call',
      description: 'Low-level call return value may not be checked, causing silent transfer failures.',
      pattern: /\.call\{/,
      recommendation: 'Check return value: (bool success, ) = addr.call{value: amount}(""); require(success);',
    },
    {
      test: () => /\.send\(/.test(sourceCode),
      severity: 'medium',
      title: 'Use of .send()',
      description: '.send() forwards only 2300 gas — can fail with contract recipients. Deprecated pattern.',
      pattern: /\.send\(/,
      recommendation: 'Use .call{value: amount}("") with proper return value checks instead of .send().',
    },
    {
      test: () => /\.transfer\(/.test(sourceCode),
      severity: 'medium',
      title: 'Use of .transfer()',
      description: '.transfer() limits gas to 2300 — may break with smart contract wallets or after EIP-1884.',
      pattern: /\.transfer\(/,
      recommendation: 'Use .call{value: amount}("") with reentrancy protection instead of .transfer().',
    },
    {
      test: () => /block\.timestamp/.test(sourceCode) && /require|if/.test(sourceCode),
      severity: 'medium',
      title: 'Block Timestamp Dependency',
      description: 'block.timestamp can be manipulated by miners within ~15 seconds — unsafe for critical logic.',
      pattern: /block\.timestamp/,
      recommendation: 'Avoid block.timestamp for randomness or strict deadlines. Use block.number for longer time windows.',
    },
    {
      test: () => /pragma solidity \^/.test(sourceCode),
      severity: 'low',
      title: 'Floating Pragma Version',
      description: 'Caret (^) allows any compatible compiler version — may compile with different, untested versions.',
      pattern: /pragma solidity \^/,
      recommendation: 'Lock to a specific version: pragma solidity 0.8.20;',
    },
    {
      test: () => /onlyOwner|require\s*\(\s*msg\.sender\s*==/.test(sourceCode) && !/Ownable|AccessControl/.test(sourceCode),
      severity: 'low',
      title: 'Custom Access Control',
      description: 'Manual owner checks are error-prone compared to battle-tested OpenZeppelin AccessControl.',
      pattern: /onlyOwner|msg\.sender\s*==/,
      recommendation: 'Use OpenZeppelin Ownable or AccessControl for standardized access management.',
    },
    {
      test: () => /public\s+\w+\s*\([^)]*\)\s*(?:payable\s*)?\{/.test(sourceCode.replace(/\n/g, ' ')),
      severity: 'info',
      title: 'Public Functions Instead of External',
      description: 'Public functions copy calldata to memory even for external calls, wasting gas.',
      pattern: /function\s+\w+\([^)]*\)\s*public/,
      recommendation: 'Use external instead of public when the function is only called externally.',
    },
  ];

  for (const check of checks) {
    if (check.test()) {
      vulnerabilities.push({
        severity: check.severity,
        title: check.title,
        description: check.description,
        lineNumber: findLineNumber(sourceCode, check.pattern),
        recommendation: check.recommendation,
      });
    }
  }

  if (/\.call\{/.test(sourceCode)) {
    gasOptimizations.push('Use custom errors (revert InsufficientBalance()) instead of require strings to save deployment gas');
  }
  if (/for\s*\(/.test(sourceCode)) {
    gasOptimizations.push('Cache array length in loops: uint256 len = arr.length; for (uint256 i; i < len; ++i)');
  }
  gasOptimizations.push('Use uint256 as default integer type unless explicitly packing storage slots');
  gasOptimizations.push('Mark functions as external instead of public when not called internally');

  if (!/event\s+\w+/.test(sourceCode)) {
    bestPractices.push('Emit events for all state-changing operations for off-chain indexing and debugging');
  }
  if (!/\/\*\*|\/\/\s*@/.test(sourceCode)) {
    bestPractices.push('Add NatSpec documentation (@notice, @param, @return) to all public functions');
  }
  bestPractices.push('Use OpenZeppelin contracts for standard patterns (ReentrancyGuard, Ownable, SafeERC20)');
  bestPractices.push('Run Slither or Mythril alongside manual review before mainnet deployment');

  if (vulnerabilities.length === 0) {
    vulnerabilities.push({
      severity: 'info',
      title: 'No Major Issues Detected',
      description: 'Static analysis found no common vulnerability patterns. Always review logic manually before deployment.',
      lineNumber: null,
      recommendation: 'Add unit tests with Foundry/Hardhat and consider a professional audit for production contracts.',
    });
  }

  const score = Math.max(15,
    100
    - vulnerabilities.filter((v) => v.severity === 'critical').length * 25
    - vulnerabilities.filter((v) => v.severity === 'high').length * 12
    - vulnerabilities.filter((v) => v.severity === 'medium').length * 6
    - vulnerabilities.filter((v) => v.severity === 'low').length * 3
  );

  const nameMatch = sourceCode.match(/contract\s+(\w+)/);
  return normalizeAnalysis({
    contractName: nameMatch?.[1] || 'Unknown',
    securityScore: score,
    summary: `Static security scan complete. Found ${vulnerabilities.length} finding(s) across common Solidity vulnerability patterns.`,
    vulnerabilities,
    gasOptimizations,
    bestPractices,
  });
}

async function callGroq(sourceCode) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || apiKey.includes('your_')) return null;

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: `Analyze:\n\`\`\`solidity\n${sourceCode}\n\`\`\`` },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.1,
    }),
  });

  if (!res.ok) throw new Error(`Groq: ${res.status} ${(await res.text()).slice(0, 100)}`);
  const data = await res.json();
  return normalizeAnalysis(JSON.parse(data.choices[0].message.content));
}

async function callGemini(sourceCode) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.includes('your_')) return null;

  const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: `${SYSTEM_PROMPT}\n\nAnalyze:\n\`\`\`solidity\n${sourceCode}\n\`\`\`` }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.1 },
    }),
  });

  if (!res.ok) throw new Error(`Gemini: ${res.status} ${(await res.text()).slice(0, 100)}`);
  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Gemini returned empty response');
  return normalizeAnalysis(JSON.parse(text));
}

export function getAiStatus() {
  const provider = process.env.AI_PROVIDER || 'static';
  if (provider === 'static') return { aiEnabled: true, provider: 'static', label: 'Static Analyzer' };
  if (provider === 'groq' && process.env.GROQ_API_KEY && !process.env.GROQ_API_KEY.includes('your_')) {
    return { aiEnabled: true, provider: 'groq', label: 'Groq AI (Free)' };
  }
  if (provider === 'gemini' && process.env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY.includes('your_')) {
    return { aiEnabled: true, provider: 'gemini', label: 'Gemini AI (Free)' };
  }
  return { aiEnabled: true, provider: 'static', label: 'Static Analyzer' };
}

export async function analyzeContract(sourceCode) {
  const provider = process.env.AI_PROVIDER || 'static';

  if (provider === 'static') {
    return { ...getStaticAnalysis(sourceCode), analysisMode: 'static', aiModel: 'static-analyzer-v2' };
  }

  try {
    let result;
    let aiModel;

    if (provider === 'groq') {
      result = await callGroq(sourceCode);
      aiModel = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
    } else if (provider === 'gemini') {
      result = await callGemini(sourceCode);
      aiModel = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
    }

    if (result) {
      return { ...result, analysisMode: 'ai', aiModel };
    }
  } catch (err) {
    console.warn(`${provider} failed, using static analyzer:`, err.message);
  }

  const staticResult = getStaticAnalysis(sourceCode);
  return {
    ...staticResult,
    analysisMode: 'static',
    aiModel: 'static-analyzer-v2',
    summary: `${staticResult.summary} (${provider} unavailable — using instant static scan.)`,
  };
}
