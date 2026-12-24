import { Message } from "@arco-design/web-vue";
import { glassColors } from "../tokens.js";
import { useTheme } from "./theme.js";

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export async function copyText(text) {
  const value = String(text ?? "");
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    void 0;
  }
  try {
    const area = document.createElement("textarea");
    area.value = value;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-999px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.focus();
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

export function notify(message, tone = "info") {
  const method = { success: "success", warning: "warning", danger: "error", error: "error" }[tone] || "info";
  Message[method]({
    content: String(message ?? ""),
    duration: 2800,
    closable: true,
    showIcon: true,
  });
}

export function resolveTokenValue(tokens, value, depth = 0) {
  if (typeof value !== "string" || depth > 6) return value;
  return value.replace(/var\(--ag-([a-z0-9-]+)(?:,\s*([^)]+))?\)/gi, (match, key, fallback) => {
    if (Object.prototype.hasOwnProperty.call(tokens, key)) {
      return resolveTokenValue(tokens, tokens[key], depth + 1);
    }
    return fallback ? resolveTokenValue(tokens, fallback.trim(), depth + 1) : match;
  });
}

export function isGradient(value) {
  return typeof value === "string" && /gradient\(/i.test(value);
}

export function tokenCssVar(key) {
  return `--ag-${key}`;
}

export function toCssSize(value, fallback = "14px") {
  if (value == null || value === "") return fallback;
  const text = String(value).trim();
  return /^-?\d+(\.\d+)?$/.test(text) ? `${text}px` : text;
}

export function tokenNumber(value, fallback = 0) {
  if (typeof value === "number") return value;
  const match = String(value ?? "").match(/-?\d+(\.\d+)?/);
  return match ? Number(match[0]) : fallback;
}

function glassSpec(options) {
  const { mode, activeTokens, activeMaterials } = useTheme();
  const { fill, blur, border, radius, shadow, highlight = true } = { ...activeMaterials.value[1], ...options };
  const fillPercent = clamp(Number(fill) || 0, 0, 100);
  const edgePercent = clamp(Number(border) || 0, 0, 100);
  const blurPx = Math.max(0, Number(blur) || 0);
  const radiusPx = Math.max(0, Number(radius) || 0);
  const layers = [];
  if (highlight) layers.push(`inset 0 1px 0 ${activeTokens.value.highlight}`);
  if (shadow && shadow !== "none") layers.push(shadow);
  const dark = mode.value === "dark";
  return {
    ...glassColors(fillPercent, edgePercent, dark, activeTokens.value),
    radius: `${radiusPx}px`,
    shadow: layers.length ? layers.join(", ") : "none",
    backdrop: `blur(${Math.round(blurPx)}px) saturate(${activeTokens.value["glass-saturation"]})`,
  };
}

export function glassStyle(options) {
  const spec = glassSpec(options);
  return {
    background: spec.fill,
    border: `1px solid ${spec.edge}`,
    borderRadius: spec.radius,
    boxShadow: spec.shadow,
    WebkitBackdropFilter: spec.backdrop,
    backdropFilter: spec.backdrop,
  };
}

export function glassCss(options) {
  const spec = glassSpec(options);
  return [
    ".aurora-glass-demo {",
    `  background: ${spec.fill};`,
    `  border: 1px solid ${spec.edge};`,
    `  border-radius: ${spec.radius};`,
    `  box-shadow: ${spec.shadow};`,
    `  -webkit-backdrop-filter: ${spec.backdrop};`,
    `  backdrop-filter: ${spec.backdrop};`,
    "}",
  ].join("\n");
}
