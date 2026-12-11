type Theme = "light" | "dark";

const duration = 480;
const easing = "cubic-bezier(0.77, 0, 0.175, 1)";
const paintProperties = [
  "color", "background-color", "background-image", "border-color",
  "outline", "outline-offset", "box-shadow", "fill", "stroke",
  "transform", "scale", "opacity", "visibility", "color-scheme",
];

// Native captures can be skipped by the browser. Keep a frozen copy of the
// old page ready so that this still opens the same curtain when that happens.
function capturePage() {
  const source = document.querySelector<HTMLElement>(".site-shell");
  if (!source) return null;
  const rootStyle = getComputedStyle(document.documentElement);
  const bodyStyle = getComputedStyle(document.body);
  const layer = document.createElement("div");
  layer.className = "theme-curtain";
  layer.inert = true;
  layer.setAttribute("aria-hidden", "true");
  for (const token of ["--paper", "--ink", "--grid", "--accent"]) {
    layer.style.setProperty(token, rootStyle.getPropertyValue(token));
  }
  layer.style.colorScheme = document.documentElement.classList.contains("dark") ? "dark" : "light";

  const pane = document.createElement("div");
  pane.className = "theme-curtain-pane";
  pane.style.backgroundColor = bodyStyle.backgroundColor;
  pane.style.backgroundImage = bodyStyle.backgroundImage;
  pane.style.backgroundSize = bodyStyle.backgroundSize;
  pane.style.backgroundPosition = `${-scrollX}px ${-scrollY}px`;
  const content = document.createElement("div");
  content.className = "theme-curtain-content";
  content.style.top = `${-scrollY}px`;
  content.style.left = `${-scrollX}px`;
  content.style.width = `${document.documentElement.clientWidth}px`;
  const copy = source.cloneNode(true) as HTMLElement;
  const originals = [source, ...source.querySelectorAll<HTMLElement | SVGElement>("*")];
  const copies = [copy, ...copy.querySelectorAll<HTMLElement | SVGElement>("*")];
  for (let index = 0; index < originals.length; index++) {
    const original = originals[index];
    const clone = copies[index];
    const style = getComputedStyle(original);
    clone.removeAttribute("id");
    clone.removeAttribute("autofocus");
    clone.style.transition = "none";
    clone.style.animationPlayState = "paused";
    for (const property of paintProperties) {
      clone.style.setProperty(property, style.getPropertyValue(property));
    }
    if (original instanceof HTMLInputElement && clone instanceof HTMLInputElement) {
      clone.value = original.value;
      clone.checked = original.checked;
    } else if (original instanceof HTMLTextAreaElement && clone instanceof HTMLTextAreaElement) {
      clone.value = original.value;
    } else if (original instanceof HTMLSelectElement && clone instanceof HTMLSelectElement) {
      clone.selectedIndex = original.selectedIndex;
    }
    if (style.position === "sticky") {
      const bounds = original.getBoundingClientRect();
      const pinned = clone.cloneNode(true) as HTMLElement;
      Object.assign(pinned.style, {
        position: "absolute", left: `${bounds.left}px`, top: `${bounds.top}px`,
        width: `${bounds.width}px`, height: `${bounds.height}px`, margin: "0",
      });
      clone.style.visibility = "hidden";
      pane.append(pinned);
    }
  }
  copy.querySelectorAll("script, noscript").forEach(element => element.remove());
  content.append(copy);
  pane.prepend(content);
  layer.append(pane, pane.cloneNode(true));
  return layer;
}

export function createThemeCurtain(applyTheme: (theme: Theme) => void) {
  const root = document.documentElement;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let requested: Theme | null = null;
  let running = false;
  let disposed = false;
  let frame: number | null = null;
  let native: ViewTransition | null = null;
  let snapshot: HTMLElement | null = null;
  let animations: Animation[] = [];
  const currentTheme = (): Theme => root.classList.contains("dark") ? "dark" : "light";
  const reduceMotion = () => motion.matches;

  function motionChanged() {
    if (!motion.matches) return;
    native?.skipTransition();
    animations.forEach(animation => animation.cancel());
  }
  motion.addEventListener("change", motionChanged);

  function clearCurtain() {
    snapshot?.remove();
    snapshot = null;
    animations = [];
    native = null;
    delete root.dataset.themeCurtain;
    delete root.dataset.themeMotion;
  }

  async function openSnapshot(next: Theme) {
    if (disposed) return;
    if (!snapshot || document.hidden || reduceMotion()) {
      applyTheme(next);
      return;
    }
    if (!snapshot.isConnected) document.body.append(snapshot);
    applyTheme(next);
    animations = [...snapshot.children].map((pane, index) => pane.animate(
      index === 0
        ? [{ clipPath: "inset(0 50% 0 0)" }, { clipPath: "inset(0 100% 0 0)" }]
        : [{ clipPath: "inset(0 0 0 50%)" }, { clipPath: "inset(0 0 0 100%)" }],
      { duration, easing, fill: "forwards" },
    ));
    await Promise.allSettled(animations.map(animation => animation.finished));
  }

  async function changeTheme(next: Theme) {
    delete root.dataset.themeMotion;
    if (document.hidden || reduceMotion()) {
      applyTheme(next);
      return;
    }
    snapshot = capturePage();
    root.dataset.themeCurtain = "";
    try {
      if (!document.startViewTransition) {
        await openSnapshot(next);
        return;
      }
      native = document.startViewTransition(() => {
        if (!disposed) applyTheme(next);
      });
      await native.ready;
      await native.finished;
    } catch {
      if (disposed) return;
      // Cover the page before a skipped capture releases its rendering pause.
      if (snapshot && !document.hidden && !reduceMotion()) document.body.append(snapshot);
      await native?.updateCallbackDone.catch(() => {});
      await native?.finished.catch(() => {});
      await openSnapshot(next);
    } finally {
      clearCurtain();
    }
  }

  async function run() {
    frame = null;
    try {
      while (!disposed && requested !== null && requested !== currentTheme()) {
        await changeTheme(requested);
      }
    } finally {
      running = false;
      requested = null;
      clearCurtain();
    }
  }

  return {
    toggle() {
      requested = (requested ?? currentTheme()) === "dark" ? "light" : "dark";
      if (running) return;
      running = true;
      // Coalesce taps before the first paint, then finish each curtain before
      // applying the latest queued choice. No overlapping native captures.
      frame = requestAnimationFrame(() => { void run(); });
    },
    dispose() {
      disposed = true;
      motion.removeEventListener("change", motionChanged);
      if (frame !== null) cancelAnimationFrame(frame);
      native?.skipTransition();
      animations.forEach(animation => animation.cancel());
      clearCurtain();
    },
  };
}
