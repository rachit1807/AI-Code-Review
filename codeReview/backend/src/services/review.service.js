const LANGUAGE_ALIASES = {
  js: "javascript",
  jsx: "javascript",
  ts: "typescript",
  tsx: "typescript",
  py: "python",
  c: "c",
  cc: "cpp",
  "c++": "cpp",
};

const SEVERITY_WEIGHT = { critical: 4, high: 3, medium: 2, low: 1 };

function normalizeLanguage(language, code) {
  const requested = String(language || "").toLowerCase().trim();
  if (requested) return LANGUAGE_ALIASES[requested] || requested;
  if (/^\s*(def |from \S+ import |import \S+)/m.test(code)) return "python";
  if (/\b(public static void main|System\.out\.)/.test(code)) return "java";
  if (/^\s*#include\s*[<"]/m.test(code)) return "cpp";
  if (/\b(interface|type)\s+\w+|:\s*(string|number|boolean)\b/.test(code)) return "typescript";
  return "javascript";
}

function lineNumberAt(code, index) {
  return code.slice(0, index).split("\n").length;
}

function createCollector(code) {
  const findings = [];
  const seen = new Set();

  function add(severity, category, title, message, suggestion, line = null) {
    const key = `${title}:${line || 0}`;
    if (seen.has(key)) return;
    seen.add(key);
    findings.push({ severity, category, title, message, suggestion, line });
  }

  function match(regex, details, limit = 5) {
    const flags = regex.flags.includes("g") ? regex.flags : `${regex.flags}g`;
    const matcher = new RegExp(regex.source, flags);
    let result;
    let count = 0;
    while ((result = matcher.exec(code)) && count < limit) {
      add(...details, lineNumberAt(code, result.index));
      count += 1;
      if (result[0].length === 0) matcher.lastIndex += 1;
    }
  }

  return { add, match, findings };
}

function analyzeCommon(code, collector, mode) {
  const lines = code.split("\n");
  lines.forEach((line, index) => {
    if (line.length > (mode === "strict" ? 100 : 120)) {
      collector.add(
        "low",
        "readability",
        "Long line",
        `Line ${index + 1} is ${line.length} characters long.`,
        "Break the expression into smaller named steps.",
        index + 1
      );
    }
    if (/\s+$/.test(line)) {
      collector.add(
        "low",
        "readability",
        "Trailing whitespace",
        "Whitespace at the end of a line adds noisy diffs.",
        "Enable trim-on-save in the editor.",
        index + 1
      );
    }
  });

  collector.match(
    /\b(api[_-]?key|password|secret|token)\b\s*[:=]\s*["'][^"']{6,}["']/gi,
    ["critical", "security", "Possible hard-coded credential", "A credential-like value is stored directly in source code.", "Move secrets to environment variables and rotate exposed values."]
  );
  collector.match(
    /\b(eval|exec)\s*\(/gi,
    ["high", "security", "Dynamic code execution", "Dynamic execution can run untrusted input as code.", "Replace it with explicit parsing or a safe allow-list."]
  );
  collector.match(
    /\bhttps?:\/\/[^\s"']+/gi,
    ["low", "bestPractices", "Hard-coded endpoint", "A network endpoint is embedded in the source.", "Move deployment-specific endpoints to configuration."]
  );
  collector.match(
    /\b(TODO|FIXME|HACK)\b/gi,
    ["low", "maintainability", "Unresolved maintenance marker", "The code contains an unfinished maintenance marker.", "Resolve it or link it to a tracked issue."]
  );
  collector.match(
    /(SELECT|INSERT|UPDATE|DELETE)[\s\S]{0,80}(\+|\$\{)/gi,
    ["high", "security", "Possible SQL injection", "SQL appears to be assembled with string interpolation.", "Use parameterized queries or prepared statements."]
  );

  if (code.length > 50_000) {
    collector.add(
      "medium",
      "maintainability",
      "Large review unit",
      "This submission is large enough to hide responsibilities and duplicate logic.",
      "Split it into focused modules and review them independently."
    );
  }
}

function analyzeJavaScript(code, collector) {
  collector.match(/\bvar\s+[A-Za-z_$]/g, ["medium", "maintainability", "Function-scoped variable", "`var` can escape the block where it is declared.", "Prefer `const`, or `let` when reassignment is required."]);
  collector.match(/(?<![=!])==(?!=)/g, ["medium", "bestPractices", "Loose equality", "Loose equality performs implicit type coercion.", "Use strict equality (`===`) unless coercion is intentional."]);
  collector.match(/\.innerHTML\s*=/g, ["high", "security", "Unsafe HTML assignment", "Assigning unsanitized HTML can introduce cross-site scripting.", "Use textContent or sanitize trusted HTML before rendering."]);
  collector.match(/\bnew\s+Function\s*\(/g, ["critical", "security", "Runtime function construction", "Constructing functions from strings executes code dynamically.", "Use normal functions and validate data instead of executable strings."]);
  collector.match(/\bdocument\.write\s*\(/g, ["high", "security", "Document write", "document.write can inject markup and replace the active document.", "Build DOM nodes with safe APIs."]);
  collector.match(/\.forEach\s*\(\s*async\b/g, ["high", "performance", "Unawaited async loop", "forEach does not await asynchronous callbacks.", "Use `for...of` with await or `Promise.all`."]);
  collector.match(/\bconsole\.(log|debug)\s*\(/g, ["low", "bestPractices", "Debug logging", "Debug logging can leak data and create noisy production output.", "Use a configured logger and appropriate log levels."]);
}

function analyzePython(code, collector) {
  collector.match(/^\s*except\s*:/gm, ["high", "maintainability", "Bare exception handler", "A bare except hides interrupts and unrelated failures.", "Catch a specific exception type and handle it deliberately."]);
  collector.match(/\bsubprocess\.[A-Za-z_]+\([^\n]*shell\s*=\s*True/g, ["critical", "security", "Shell command injection risk", "Running a shell with dynamic input can execute arbitrary commands.", "Pass an argument array and keep `shell=False`."]);
  collector.match(/\bos\.system\s*\(/g, ["high", "security", "Unsafe system command", "os.system invokes a shell and is difficult to validate safely.", "Use subprocess.run with an argument array and checked return code."]);
  collector.match(/def\s+\w+\([^)]*=\s*(\[\]|\{\})/g, ["medium", "maintainability", "Mutable default argument", "A mutable default is shared between function calls.", "Use `None` and create the collection inside the function."]);
  collector.match(/^\s*from\s+\S+\s+import\s+\*/gm, ["medium", "readability", "Wildcard import", "Wildcard imports obscure where names originate.", "Import only the names that are used."]);
  collector.match(/^\s*print\s*\(/gm, ["low", "bestPractices", "Debug printing", "Direct printing is difficult to control in production.", "Use the logging module with a suitable level."]);
}

function analyzeJava(code, collector) {
  collector.match(/Runtime\.getRuntime\(\)\.exec\s*\(/g, ["high", "security", "Runtime command execution", "Executing a constructed system command can allow command injection.", "Use ProcessBuilder with validated argument values."]);
  collector.match(/catch\s*\(\s*Exception\b/g, ["medium", "maintainability", "Overly broad exception handler", "Catching Exception can hide programming errors.", "Catch the narrowest expected exception types."]);
  collector.match(/System\.out\.(print|println)\s*\(/g, ["low", "bestPractices", "Console output", "Direct console output lacks levels and structured context.", "Use a logging facade."]);
}

function analyzeCpp(code, collector) {
  collector.match(/\bgets\s*\(/g, ["critical", "security", "Unbounded input", "gets cannot prevent a buffer overflow.", "Use fgets with an explicit buffer length."]);
  collector.match(/\b(strcpy|strcat|sprintf)\s*\(/g, ["high", "security", "Unbounded buffer operation", "This function can write past the destination buffer.", "Use a bounded alternative and verify destination capacity."]);
  collector.match(/\bscanf\s*\(\s*"%s"/g, ["high", "security", "Unbounded string scan", "%s without a width can overflow the destination.", "Specify a maximum width or use fgets."]);
  collector.match(/\bmalloc\s*\(/g, ["low", "maintainability", "Manual memory ownership", "Allocated memory requires a clearly defined owner and release path.", "Prefer RAII containers in C++, or document and verify every free in C."]);
}

function buildImprovedCode(code, language) {
  let improved = code
    .split("\n")
    .map((line) => line.replace(/\s+$/, ""))
    .join("\n")
    .replace(/\t/g, "  ");

  if (["javascript", "typescript"].includes(language)) {
    improved = improved
      .replace(/\bvar\b/g, "let")
      .replace(/(?<![=!])==(?!=)/g, "===")
      .replace(/(?<![=!])!=(?!=)/g, "!==");
  }
  if (language === "python") {
    improved = improved.replace(/^(\s*)except\s*:/gm, "$1except Exception:");
  }
  return `${improved.trimEnd()}\n`;
}

function calculateScores(findings, mode) {
  const scores = {
    readability: 10,
    performance: 10,
    security: 10,
    maintainability: 10,
    bestPractices: 10,
  };
  const multiplier = mode === "strict" ? 1.2 : mode === "security" ? 1.1 : 1;
  findings.forEach((finding) => {
    const category = finding.category in scores ? finding.category : "bestPractices";
    const categoryMultiplier = mode === "security" && category === "security" ? 1.5 : 1;
    scores[category] -= SEVERITY_WEIGHT[finding.severity] * multiplier * categoryMultiplier;
  });
  Object.keys(scores).forEach((key) => {
    scores[key] = Math.max(0, Math.min(10, Math.round(scores[key] * 10) / 10));
  });
  scores.overall = Math.round(
    scores.readability * 2 +
      scores.performance * 1.5 +
      scores.security * 2.5 +
      scores.maintainability * 2 +
      scores.bestPractices * 2
  );
  return scores;
}

function buildMarkdown({ findings, scores, language, improvedCode, code }) {
  const strengths = [];
  if (!findings.some((item) => item.category === "security")) strengths.push("No common high-risk security pattern was detected by the rule set.");
  if (code.split("\n").every((line) => line.length <= 120)) strengths.push("Lines stay within a readable length.");
  if (/\/\/|\/\*|#\s/.test(code)) strengths.push("The submission includes developer comments.");
  if (!findings.some((item) => item.severity === "critical" || item.severity === "high")) strengths.push("No critical or high-severity rule violation was found.");
  if (!strengths.length) strengths.push("The code was accepted and reviewed successfully.");

  const issues = findings.length
    ? findings
        .map((item) => {
          const icon = { critical: "🔴", high: "🟠", medium: "🟡", low: "🟢" }[item.severity];
          const location = item.line ? ` — line ${item.line}` : "";
          return `- ${icon} **${item.title}**${location}: ${item.message}\n  - Fix: ${item.suggestion}`;
        })
        .join("\n")
    : "- No rule violations were detected.";

  const suggestions = [...new Set(findings.map((item) => item.suggestion))]
    .slice(0, 8)
    .map((suggestion) => `- ${suggestion}`)
    .join("\n") || "- Keep functions focused and add automated tests for important behavior.";

  return `# Review summary\n\nThis review used the built-in **free static analysis engine** for **${language}**. It does not send source code to an external AI provider.\n\n## Scores\n\n- Overall: **${scores.overall}/100**\n- Readability: **${scores.readability}/10**\n- Performance: **${scores.performance}/10**\n- Security: **${scores.security}/10**\n- Maintainability: **${scores.maintainability}/10**\n- Best practices: **${scores.bestPractices}/10**\n\n## ✅ Strengths\n\n${strengths.map((item) => `- ${item}`).join("\n")}\n\n## ❌ Findings\n\n${issues}\n\n## 💡 Suggested next steps\n\n${suggestions}\n\n## ✅ Safely improved code\n\nOnly mechanical, low-risk fixes are applied automatically. Review behavior-changing suggestions manually.\n\n\`\`\`${language}\n${improvedCode}\`\`\``;
}

function reviewCode(code, requestedLanguage, mode = "standard") {
  const language = normalizeLanguage(requestedLanguage, code);
  const safeMode = ["standard", "strict", "security"].includes(mode) ? mode : "standard";
  const collector = createCollector(code);

  analyzeCommon(code, collector, safeMode);
  if (["javascript", "typescript"].includes(language)) analyzeJavaScript(code, collector);
  else if (language === "python") analyzePython(code, collector);
  else if (language === "java") analyzeJava(code, collector);
  else if (["c", "cpp"].includes(language)) analyzeCpp(code, collector);

  const findings = collector.findings.sort((a, b) => SEVERITY_WEIGHT[b.severity] - SEVERITY_WEIGHT[a.severity]);
  const scores = calculateScores(findings, safeMode);
  const improvedCode = buildImprovedCode(code, language);
  return {
    engine: "static-analysis",
    language,
    mode: safeMode,
    scores,
    findings,
    improvedCode,
    review: buildMarkdown({ findings, scores, language, improvedCode, code }),
  };
}

module.exports = reviewCode;
