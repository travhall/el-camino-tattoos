type RevealWindow = Window & {
  __revealReady?: boolean;
  __revealLapsed?: boolean;
};

/**
 * Called from an effect once the page has hydrated (HeaderMenu, which is on
 * every page, and RevealOnView).
 *
 * The root layout's inline script marks <html data-js> before the first
 * paint, which holds scroll entrances hidden until they play, and takes the
 * mark off again after 4s if scripts haven't said they run, so a failed load
 * never leaves anything hidden. A slow first load (a cold dev compile, a slow
 * phone) can pass that deadline and still hydrate. This puts the mark back,
 * so every later client navigation starts its entrances hidden again instead
 * of showing the cards and then hiding them to play.
 *
 * Returns true while the first hydration is running after the deadline
 * passed: everything is already showing, so a block mounted then should stay
 * shown rather than vanish and play.
 */
export function markScriptsReady(): boolean {
  const w = window as RevealWindow;
  if (!w.__revealReady) {
    w.__revealReady = true;
    const root = document.documentElement;
    if (!root.hasAttribute("data-js")) {
      root.dataset.js = "";
      w.__revealLapsed = true;
      // The effects of the first hydration all run before the next frame.
      requestAnimationFrame(() => {
        w.__revealLapsed = false;
      });
    }
  }
  return Boolean(w.__revealLapsed);
}
