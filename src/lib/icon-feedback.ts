export function playIconFeedback(action: HTMLElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const icon = action.querySelector(".jamool-icon-art");
  if (!icon?.animate) return;
  icon.getAnimations().find((animation) => animation.id === "jamool-icon-tap")?.cancel();
  icon.animate(
    [
      { translate: "0 0", rotate: "0deg", scale: "1" },
      { translate: "0 2px", rotate: "4deg", scale: ".87 .79", offset: .21 },
      { translate: "0 -7px", rotate: "-9deg", scale: "1.09 1.12", offset: .55 },
      { translate: "0 0", rotate: "0deg", scale: "1" },
    ],
    { id: "jamool-icon-tap", duration: 420, easing: "ease-out" },
  );
}
