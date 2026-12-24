const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");
const OVERLAY_SELECTOR = ".arco-modal, .arco-drawer";
const OVERLAY_CONTAINER_SELECTOR = [
  ".arco-modal-container",
  ".arco-modal-wrapper",
  ".arco-drawer-container",
  OVERLAY_SELECTOR,
].join(",");
let titleSequence = 0;

function isVisible(element) {
  if (!(element instanceof HTMLElement)) return false;
  const style = window.getComputedStyle(element);
  if (style.display === "none" || style.visibility === "hidden") return false;
  const rect = element.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

function focusableWithin(container) {
  return [...container.querySelectorAll(FOCUSABLE_SELECTOR)].filter((element) => {
    if (element.tabIndex < 0 || element.matches(":disabled")) return false;
    if (element.closest('[inert], [aria-hidden="true"]')) return false;
    if (element.matches('input[type="radio"][name]') && element.name && !element.checked) {
      const selected = container.querySelector(`input[type="radio"][name="${CSS.escape(element.name)}"]:checked:enabled`);
      if (selected?.form === element.form && selected.getClientRects().length) return false;
    }
    const style = window.getComputedStyle(element);
    if (style.display === "none" || style.visibility === "hidden") return false;
    return element.getClientRects().length > 0;
  });
}

function visibleOverlay() {
  const overlays = [...document.querySelectorAll(".arco-modal, .arco-drawer")].filter(isVisible);
  return overlays.at(-1) || null;
}

function labelOverlay(overlay) {
  if (!overlay.hasAttribute("role")) overlay.setAttribute("role", "dialog");
  if (!overlay.hasAttribute("aria-modal")) overlay.setAttribute("aria-modal", "true");
  if (overlay.hasAttribute("aria-label") || overlay.hasAttribute("aria-labelledby")) return;
  const title = overlay.querySelector(".arco-modal-title, .arco-drawer-title");
  if (!title) {
    overlay.setAttribute("aria-label", "对话框");
    return;
  }
  if (!title.id) title.id = `ag-overlay-title-${++titleSequence}`;
  overlay.setAttribute("aria-labelledby", title.id);
}

function touchesOverlay(node) {
  if (!(node instanceof Element)) return false;
  return node.matches(OVERLAY_CONTAINER_SELECTOR) || Boolean(node.querySelector(OVERLAY_CONTAINER_SELECTOR));
}

function isRelevantMutation(record) {
  if (record.type === "attributes") {
    return record.target instanceof Element && record.target.matches(OVERLAY_CONTAINER_SELECTOR);
  }
  for (const node of [...record.addedNodes, ...record.removedNodes]) {
    if (touchesOverlay(node)) return true;
  }
  return false;
}

export function installOverlayFocus() {
  if (typeof document === "undefined") return () => {};
  let activeOverlay = null;
  let restoreTarget = null;
  let syncFrame = 0;
  let focusFrame = 0;

  function focusInside(overlay) {
    if (!overlay || !overlay.isConnected || !isVisible(overlay)) return;
    if (overlay.contains(document.activeElement)) return;
    const target = overlay.querySelector("[data-autofocus]") || focusableWithin(overlay)[0];
    target?.focus({ preventScroll: true });
  }

  function syncOverlay() {
    const next = visibleOverlay();
    if (next && next !== activeOverlay) {
      if (!activeOverlay) {
        restoreTarget = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      }
      activeOverlay = next;
      labelOverlay(activeOverlay);
      window.cancelAnimationFrame(focusFrame);
      focusFrame = window.requestAnimationFrame(() => focusInside(activeOverlay));
      return;
    }
    if (!next && activeOverlay) {
      activeOverlay = null;
      const target = restoreTarget;
      restoreTarget = null;
      if (target?.isConnected) {
        window.requestAnimationFrame(() => target.focus({ preventScroll: true }));
      }
    }
  }

  function scheduleSync() {
    window.cancelAnimationFrame(syncFrame);
    syncFrame = window.requestAnimationFrame(syncOverlay);
  }

  function onKeydown(event) {
    if (event.key !== "Tab" || event.altKey || event.ctrlKey || event.metaKey) return;
    if (document.querySelector(".palette")) return;
    const overlay = visibleOverlay();
    if (!overlay) return;
    const focusable = focusableWithin(overlay);
    if (!focusable.length) {
      event.preventDefault();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const current = document.activeElement;
    if (!overlay.contains(current)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus({ preventScroll: true });
      return;
    }
    if (!event.shiftKey && current === last) {
      event.preventDefault();
      first.focus({ preventScroll: true });
    } else if (event.shiftKey && current === first) {
      event.preventDefault();
      last.focus({ preventScroll: true });
    }
  }

  const observer = new MutationObserver((records) => {
    if (records.some(isRelevantMutation)) scheduleSync();
  });
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["style", "class", "hidden"],
  });
  document.addEventListener("keydown", onKeydown, true);
  scheduleSync();

  return () => {
    observer.disconnect();
    document.removeEventListener("keydown", onKeydown, true);
    window.cancelAnimationFrame(syncFrame);
    window.cancelAnimationFrame(focusFrame);
  };
}
