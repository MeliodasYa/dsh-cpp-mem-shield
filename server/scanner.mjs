import path from "node:path";

const EXTS = new Set([".java", ".kt", ".kts", ".xml", ".gradle", ".yml", ".yaml", ".properties", ".php", ".rb", ".erb", ".cs", ".c", ".cc", ".cpp", ".h", ".hpp", ".go", ".ex", ".exs", ".heex", ".env", ".txt"]);
const BASENAMES = new Set(["dockerfile", "cmakelists.txt", "pom.xml", ".env"]);

export function isEligibleFile(filePath) {
  const norm = String(filePath || "").toLowerCase();
  const base = path.basename(norm);
  if (base === "package-lock.json" || base === "last-scan.json") return false;
  if (BASENAMES.has(base) || base.endsWith(".blade.php")) return true;
  return EXTS.has(path.extname(norm));
}

function codeLines(text, ext) {
  let src = String(text || "");
  const hashComment = ext === ".rb" || ext === ".yml" || ext === ".yaml" || ext === ".properties" || ext === ".ex" || ext === ".exs" || ext === ".env" || ext === ".txt";
  if (!hashComment && ext !== ".xml") src = src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  return src.split(/\r?\n/).map((line) => (hashComment ? line.replace(/(^|\s)#.*$/, "$1") : line.replace(/(^|[^:"'\\])\/\/.*$/, "$1")));
}

export function scanText(rawText, fileLabel = "src/net.c") {
  const ext = path.extname(String(fileLabel).toLowerCase());
  const rawLines = String(rawText || "").split(/\r?\n/);
  const lines = codeLines(rawText, ext);
  const findings = [];
  const push = (ruleId, severity, i, col, message, fixHint) => {
    findings.push({ ruleId, severity, file: fileLabel, line: i + 1, column: Math.max(1, col + 1), snippet: String(rawLines[i] || "").trim().slice(0, 140), message, fixHint });
  };
  for (let i = 0; i < lines.length; i += 1) {
    const code = lines[i];
    if (!code.trim()) continue;
    if (/\b(?:gets|strcpy|strcat|sprintf|vsprintf)\s*\(/.test(code)) {
      push("CPP_BANNED_OVERFLOW_FUNC", "CRITICAL", i, 0,
        "Unbounded C string function (gets/strcpy/strcat/sprintf) leads to stack/heap buffer overflows.",
        "Replace with bounded snprintf/strlcpy or std::string.");
    }
    if (/\b(?:system|popen)\s*\(/.test(code)) {
      push("CPP_SYSTEM_OR_POPEN_INJECTION", "CRITICAL", i, 0,
        "system()/popen() passes strings through /bin/sh and enables command injection.",
        "Use posix_spawn/execve with explicit argv arrays.");
    }
    if (/\b(?:printf|fprintf|syslog)\s*\(\s*[a-zA-Z_][a-zA-Z0-9_]*\s*\)/.test(code)) {
      push("CPP_FORMAT_STRING_VULN", "CRITICAL", i, 0,
        "Passing a variable directly as the format string permits arbitrary memory reads/writes.",
        "Always pass a literal format string: printf(\"%s\", msg).");
    }
    if (/\brand\s*\(\s*\)/.test(code)) {
      push("CPP_WEAK_RAND_PRNG", "MEDIUM", i, 0,
        "C rand() is predictable and unsuitable for tokens, keys, or security-sensitive IDs.",
        "Use getrandom(), arc4random_buf(), or OpenSSL RAND_bytes().");
    }
    if (/\bmemcpy\s*\(\s*[^,]+,\s*[^,]+,\s*(?:len|size|n|pkt_len)\s*\)/.test(code) && !/sizeof|min|<=|</.test(lines.slice(Math.max(0, i - 2), i + 1).join(" "))) {
      push("CPP_UNCHECKED_MEMCPY_LENGTH", "HIGH", i, 0,
        "memcpy() with an unchecked dynamic length variable risks heap/stack buffer overwrite.",
        "Verify len <= sizeof(dst) before calling memcpy().");
    }
  }
  return findings;
}
