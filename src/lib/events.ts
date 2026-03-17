// Lightweight custom event bus for cross-component communication
// Used to signal XP changes, achievement unlocks, etc.

export function emitXPGain(amount: number) {
  document.dispatchEvent(new CustomEvent("nexus:xp-gain", { detail: { amount } }));
}

export function emitAchievementUnlock(title: string) {
  document.dispatchEvent(new CustomEvent("nexus:achievement", { detail: { title } }));
}

export function emitRefreshSidebar() {
  document.dispatchEvent(new CustomEvent("nexus:refresh-sidebar"));
}

export function onXPGain(handler: (amount: number) => void): () => void {
  const listener = (e: Event) => handler((e as CustomEvent).detail.amount);
  document.addEventListener("nexus:xp-gain", listener);
  return () => document.removeEventListener("nexus:xp-gain", listener);
}

export function onAchievementUnlock(handler: (title: string) => void): () => void {
  const listener = (e: Event) => handler((e as CustomEvent).detail.title);
  document.addEventListener("nexus:achievement", listener);
  return () => document.removeEventListener("nexus:achievement", listener);
}

export function onRefreshSidebar(handler: () => void): () => void {
  document.addEventListener("nexus:refresh-sidebar", handler);
  return () => document.removeEventListener("nexus:refresh-sidebar", handler);
}

export function emitReviewsDue(count: number) {
  document.dispatchEvent(new CustomEvent("nexus:reviews-due", { detail: { count } }));
}

export function onReviewsDue(handler: (count: number) => void): () => void {
  const listener = (e: Event) => handler((e as CustomEvent).detail.count);
  document.addEventListener("nexus:reviews-due", listener);
  return () => document.removeEventListener("nexus:reviews-due", listener);
}

export function emitConfetti() {
  document.dispatchEvent(new CustomEvent("nexus:confetti"));
}

export function onConfetti(handler: () => void): () => void {
  document.addEventListener("nexus:confetti", handler);
  return () => document.removeEventListener("nexus:confetti", handler);
}
