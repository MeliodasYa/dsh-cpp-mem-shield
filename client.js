/**
 * dsh-cpp-mem-shield — Browser UI (Apple HIG C/C++ Mem Shield Workbench, zero external deps).
 */
window.__ModuleLoader__.load({
  id: "dsh-cpp-mem-shield",
  factory: (require) => {
    const React = require("react");
    const { useState, useEffect, useCallback } = React;
    const h = React.createElement;

    const PANEL_ID = "dsh-cpp-mem-shield-panel";
    const SIDE_ID = "dsh-cpp-mem-shield-side";
    const API_BASE = "/dsh-cpp-mem-shield/api";
    const STYLE_ID = "dsh-cpp-mem-shield-style";

    const I18N = {
      "en": {
        "filesScanned": "Files",
        "critical": "Critical",
        "liveAlerts": "Live Alerts",
        "scanning": "Auditing...",
        "title": "C/C++ Mem Shield",
        "subtitle": "strcpy/gets Overflow · system/popen · Format String · Weak rand() · Unsafe memcpy",
        "auditTab": "Memory Risks",
        "guardTab": "CMake Flags Gen",
        "hits": "C/C++ Risks",
        "scanBtn": "Audit C/C++",
        "genBtn": "Generate Hardened CMake",
        "noScan": "Click Audit C/C++ to eliminate classic buffer overflows and format-string bugs.",
        "cleanMsg": "C/C++ sources avoid banned unbounded functions and enable modern compiler mitigations."
      },
      "zh": {
        "filesScanned": "已扫文件",
        "critical": "高危",
        "liveAlerts": "写入告警",
        "scanning": "正在审计...",
        "title": "C/C++ Mem Shield 内存安全盾",
        "subtitle": "缓冲区溢出函数 · system 注入 · 格式化字符串 · 弱随机 rand · 无界拷贝",
        "auditTab": "内存隐患",
        "guardTab": "CMake 加固标志",
        "hits": "C/C++ 风险",
        "scanBtn": "审计 C/C++ 源码",
        "genBtn": "生成加固 CMake 配置",
        "noScan": "点击「审计 C/C++ 源码」，抓出 strcpy/sprintf 栈溢出与 printf(user_input) 漏洞。",
        "cleanMsg": "零禁用不安全 C 函数、FORTIFY_SOURCE 与栈保护编译选项均已到位！"
      }
    };

    const CSS = `
.cc-root { --cc-bg:#f5f5f7; --cc-surface:#ffffff; --cc-glass:rgba(255,255,255,0.78); --cc-fill:rgba(118,118,128,0.12); --cc-border:rgba(60,60,67,0.12); --cc-text:#1d1d1f; --cc-text-2:rgba(29,29,31,0.68); --cc-blue:#0071e3; --cc-green:#248a3d; --cc-red:#d70015; --cc-red-tint:rgba(255,59,48,0.14); --cc-font:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC",sans-serif; --cc-mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace; font-family:var(--cc-font); color:var(--cc-text); background:var(--cc-bg); height:100%; display:flex; flex-direction:column; overflow:hidden; -webkit-font-smoothing:antialiased; }
html.dark .cc-root,[data-theme="dark"] .cc-root,[data-color-mode="dark"] .cc-root { --cc-bg:#000000; --cc-surface:#1c1c1e; --cc-glass:rgba(28,28,30,0.78); --cc-fill:rgba(118,118,128,0.24); --cc-border:rgba(255,255,255,0.12); --cc-text:#f5f5f7; --cc-text-2:rgba(245,245,247,0.70); --cc-blue:#0a84ff; --cc-green:#30d158; --cc-red:#ff453a; --cc-red-tint:rgba(255,69,58,0.18); }
@media (prefers-color-scheme:dark) { .cc-root { --cc-bg:#000000; --cc-surface:#1c1c1e; --cc-glass:rgba(28,28,30,0.78); --cc-fill:rgba(118,118,128,0.24); --cc-border:rgba(255,255,255,0.12); --cc-text:#f5f5f7; --cc-text-2:rgba(245,245,247,0.70); --cc-blue:#0a84ff; --cc-green:#30d158; --cc-red:#ff453a; --cc-red-tint:rgba(255,69,58,0.18); } }
.cc-num { font-variant-numeric:tabular-nums; }
.cc-bar { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:12px 16px; background:var(--cc-glass); backdrop-filter:blur(20px) saturate(180%); border-bottom:1px solid var(--cc-border); flex-wrap:wrap; }
.cc-seg { display:inline-flex; padding:2px; gap:2px; background:var(--cc-fill); border-radius:10px; }
.cc-seg button { border:0; background:transparent; color:var(--cc-text-2); font-size:12px; font-weight:500; padding:4px 10px; border-radius:8px; cursor:pointer; }
.cc-seg button[aria-selected="true"] { background:var(--cc-surface); color:var(--cc-text); box-shadow:0 1px 3px rgba(0,0,0,0.12); }
.cc-btn { border:0; border-radius:9999px; font-size:12px; font-weight:500; padding:6px 13px; cursor:pointer; background:var(--cc-fill); color:var(--cc-text); }
.cc-btn-primary { background:var(--cc-blue); color:#fff; }
.cc-body { flex:1; overflow-y:auto; padding:14px 16px; display:flex; flex-direction:column; gap:12px; }
.cc-bento { display:grid; grid-template-columns:repeat(auto-fit,minmax(135px,1fr)); gap:10px; }
.cc-card { background:var(--cc-surface); border:1px solid var(--cc-border); border-radius:14px; padding:13px 15px; }
.cc-kpi-label { font-size:11px; color:var(--cc-text-2); font-weight:500; }
.cc-kpi-val { font-size:21px; font-weight:600; letter-spacing:-0.025em; margin-top:3px; }
.cc-pill { display:inline-flex; align-items:center; gap:6px; padding:3px 9px; border-radius:9999px; font-size:11px; font-weight:600; border:1px solid var(--cc-border); background:var(--cc-fill); cursor:pointer; }
.cc-badge { display:inline-flex; align-items:center; padding:2px 8px; border-radius:9999px; font-size:11px; font-weight:600; }
.cc-area { width:100%; min-height:110px; box-sizing:border-box; background:var(--cc-fill); border:1px solid transparent; border-radius:10px; padding:9px 11px; color:var(--cc-text); font-family:var(--cc-mono); font-size:12px; outline:none; resize:vertical; }
`;

    function ensureStyle() { if (typeof document !== "undefined" && !document.getElementById(STYLE_ID)) { const el = document.createElement("style"); el.id = STYLE_ID; el.textContent = CSS; document.head.appendChild(el); } }
    function GlyphIcon({ size = 18 }) {
      return h("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" },
        h("path", { d: "M10 7L6 7L5 12L6 17L10 17M13 12L17 12M15 10L15 14M18 12L21 12M19.5 10L19.5 14" })
      );
    }
    async function apiFetch(route, opts = {}) { const res = await fetch(`${API_BASE}${route}`, { headers: { "Content-Type": "application/json", ...(opts.headers || {}) }, ...opts }); return res.json(); }
    class ErrorBoundary extends React.Component {
      constructor(props) { super(props); this.state = { error: null }; }
      static getDerivedStateFromError(error) { return { error }; }
      render() { return this.state.error ? h("div", { className: "cc-root", style: { padding: 16 } }, String(this.state.error.message || this.state.error)) : this.props.children; }
    }

    function MainPanel({ defaultLang = "zh" }) {
      const [lang, setLang] = useState(defaultLang);
      const t = I18N[lang] || I18N.en;
      const [tab, setTab] = useState("audit");
      const [state, setState] = useState(null);
      const [scan, setScan] = useState(null);
      const [ifaceIn, setIfaceIn] = useState("target=app enableAsan=true cxxStd=20");
      const [gRes, setGRes] = useState(null);
      const [busy, setBusy] = useState(false);

      useEffect(() => { ensureStyle(); }, []);
      const refresh = useCallback(async () => { try { const r = await apiFetch("/state"); if (r?.ok) { setState(r); if (r.lastScan) setScan(r.lastScan); } } catch {} }, []);
      useEffect(() => { refresh(); }, [refresh]);

      async function runScan() { setBusy(true); try { const r = await apiFetch("/scan", { method: "POST", body: JSON.stringify({}) }); if (r?.ok) setScan(r); } finally { setBusy(false); } }
      async function genGuard() { setBusy(true); try { setGRes(await apiFetch("/generate", { method: "POST", body: JSON.stringify({ input: ifaceIn }) })); } finally { setBusy(false); } }

      return h("div", { className: "cc-root" },
        h("div", { className: "cc-bar" },
          h("div", { style: { display: "flex", alignItems: "center", gap: 10 } }, h(GlyphIcon, { size: 19 }),
            h("div", null, h("div", { style: { fontSize: 14, fontWeight: 600, letterSpacing: "-0.02em" } }, t.title), h("div", { style: { fontSize: 11, color: "var(--cc-text-2)" } }, t.subtitle))
          ),
          h("div", { style: { display: "flex", alignItems: "center", gap: 8 } },
            h("div", { className: "cc-seg" },
              h("button", { "aria-selected": tab === "audit", onClick: () => setTab("audit") }, t.auditTab),
              h("button", { "aria-selected": tab === "guard", onClick: () => setTab("guard") }, t.guardTab)
            ),
            h("button", { className: "cc-btn", onClick: () => setLang(lang === "zh" ? "en" : "zh") }, lang === "zh" ? "EN" : "中文"),
            h("button", { className: "cc-btn cc-btn-primary", disabled: busy, onClick: runScan }, busy ? t.scanning : t.scanBtn)
          )
        ),
        h("div", { className: "cc-body" },
          h("div", { className: "cc-bento cc-num" },
            h("div", { className: "cc-card" }, h("div", { className: "cc-kpi-label" }, t.filesScanned), h("div", { className: "cc-kpi-val" }, scan?.filesScanned ?? 0)),
            h("div", { className: "cc-card" }, h("div", { className: "cc-kpi-label" }, t.hits), h("div", { className: "cc-kpi-val", style: { color: (scan?.totalFindings || 0) > 0 ? "var(--cc-red)" : "var(--cc-green)" } }, scan?.totalFindings ?? 0)),
            h("div", { className: "cc-card" }, h("div", { className: "cc-kpi-label" }, t.critical), h("div", { className: "cc-kpi-val", style: { color: (scan?.criticalCount || 0) > 0 ? "var(--cc-red)" : "var(--cc-text)" } }, scan?.criticalCount ?? 0)),
            h("div", { className: "cc-card" }, h("div", { className: "cc-kpi-label" }, t.liveAlerts), h("div", { className: "cc-kpi-val" }, state?.liveAlerts?.length ?? 0))
          ),
          tab === "audit" && (!scan ? h("div", { className: "cc-card", style: { color: "var(--cc-text-2)", fontSize: 13 } }, t.noScan)
            : scan.totalFindings === 0 ? h("div", { className: "cc-card", style: { color: "var(--cc-green)", fontSize: 13, fontWeight: 500 } }, t.cleanMsg)
            : h("div", { style: { display: "flex", flexDirection: "column", gap: 8 } },
                ...scan.findings.slice(0, 60).map((f, idx) => h("div", { key: idx, className: "cc-card" },
                  h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
                    h("span", { style: { fontFamily: "var(--cc-mono)", fontWeight: 600, fontSize: 12.5 } }, `${f.file}:${f.line}:${f.column}`),
                    h("span", { className: "cc-badge", style: { background: "var(--cc-red-tint)", color: "var(--cc-red)" } }, `${f.severity} · ${f.ruleId}`)
                  ),
                  h("div", { style: { fontSize: 12, color: "var(--cc-text-2)", marginTop: 4 } }, f.message),
                  h("div", { style: { fontSize: 11.5, color: "var(--cc-green)", marginTop: 4 } }, f.fixHint)
                )))),
          tab === "guard" && h("div", { className: "cc-card", style: { display: "flex", flexDirection: "column", gap: 10 } },
            h("textarea", { className: "cc-area", value: ifaceIn, onChange: (e) => setIfaceIn(e.target.value) }),
            h("div", null, h("button", { className: "cc-btn cc-btn-primary", disabled: busy, onClick: genGuard }, t.genBtn)),
            gRes && h("pre", { style: { fontFamily: "var(--cc-mono)", fontSize: 11.5, background: "var(--cc-fill)", padding: "8px 10px", borderRadius: 10, margin: 0, overflowX: "auto" } }, gRes.code || JSON.stringify(gRes, null, 2))
          )
        )
      );
    }

    function HeaderPill({ onClick }) {
      const [scan, setScan] = useState(null);
      useEffect(() => { ensureStyle(); let a = true; const l = async () => { try { const r = await apiFetch("/state"); if (a && r?.ok) setScan(r.lastScan); } catch {} }; l(); const t = setInterval(l, 15000); return () => { a = false; clearInterval(t); }; }, []);
      const c = scan?.totalFindings ?? 0;
      return h("button", { className: "cc-pill cc-num", onClick, title: "Open C/C++ Mem Shield" },
        h("span", { style: { width: 7, height: 7, borderRadius: "50%", background: !scan ? "#8e8e93" : c > 0 ? "#ff3b30" : "#34c759", display: "inline-block" } }),
        h("span", null, scan ? `CPP · ${c} risks` : "CPP · Ready")
      );
    }

    function apply(ctx) {
      const lang = String(ctx?.locale?.current || (typeof navigator !== "undefined" ? navigator.language : "zh")).toLowerCase().startsWith("zh") ? "zh" : "en";
      const wrap = () => () => h(ErrorBoundary, null, h(MainPanel, { defaultLang: lang }));
      try {
        ctx.slots?.inject?.("main", function* () { yield ctx.slots.register({ name: "main", key: PANEL_ID }, wrap()); });
        ctx.slots?.inject?.("sidebar.panellist", () => ctx.slots.register({ name: "sidebar.panellist", id: PANEL_ID, order: 238, label: () => "C/C++ Mem Shield" }, () => h(GlyphIcon, { size: 18 })));
      } catch {}
      try {
        ctx.effect?.(() => ctx.sidebarRightTabs?.register?.({
          id: SIDE_ID, kind: SIDE_ID, priority: "extension", title: () => "C/C++ Mem Shield",
          guide: [{ id: "ccguide", order: 228, title: () => "C/C++ Mem Shield", description: () => "C/C++ Buffer-Overflow, Format-String & Compiler-Flag Auditor" }],
        }), "dsh-cpp-mem-shield: side tab");
        ctx.slots?.inject?.("sidebar.right.pane.tab", () => ctx.slots.register({ name: "sidebar.right.pane.tab", key: SIDE_ID }, wrap()));
        ctx.slots?.inject?.("conversation.session.header.utilities", () => ctx.slots.register({ name: "conversation.session.header.utilities", id: "dsh-cpp-mem-shield-hdr", order: 210 }, () =>
          h(HeaderPill, { onClick: () => ctx.sidebarRight?.open?.({ kind: SIDE_ID }) || ctx.layout?.openPanel?.(PANEL_ID) })
        ));
      } catch {}
    }

    return { apply, inject: ["slots", "locale", "sidebarRightTabs", "sidebarRight", "layout"] };
  },
});
