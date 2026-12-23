function parseKv(input) {
  const out = {};
  for (const part of String(input || "").trim().split(/\s+/)) {
    const idx = part.indexOf("=");
    if (idx > 0) out[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
  }
  return out;
}
export function generate({ input = "target=app enableAsan=true cxxStd=20" } = {}) {
  const kv = parseKv(input);
  const target = kv.target || "app";
  const enableAsan = kv.enableAsan !== "false";
  const cxxStd = Number(kv.cxxStd || 20);
  if (!/^[a-zA-Z_][a-zA-Z0-9_-]*$/.test(target) || ![17, 20, 23].includes(cxxStd)) {
    return { ok: false, error: "target must be a valid CMake target and cxxStd must be 17, 20, or 23." };
  }
  const lines = [
    "set(CMAKE_CXX_STANDARD " + cxxStd + ")",
    "target_compile_options(" + target + " PRIVATE -Wall -Wextra -Wformat=2 -Wformat-security -fstack-protector-strong -D_FORTIFY_SOURCE=3" + (enableAsan ? " -fsanitize=address,undefined" : "") + ")",
    enableAsan ? "target_link_options(" + target + " PRIVATE -fsanitize=address,undefined)" : "# ASan disabled",
  ];
  return { ok: true, target, enableAsan, cxxStd, code: lines.join("\n") + "\n" };
}
