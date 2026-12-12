// ===== New Pieces marquee =====
// Progressive enhancement: without this script (or with reduced motion),
// New Pieces stays a normal scrollable row. State lives in a data-* attribute.
const marquee = document.querySelector("pieces-marquee");
const marqueeToggle = document.querySelector("#marquee-toggle");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function handleToggle() {
    const paused = marquee.dataset.state === "playing";
    marquee.dataset.state = paused ? "paused" : "playing";
    marqueeToggle.textContent = paused ? "Play scrolling" : "Pause scrolling";
}

if (marquee && marqueeToggle && !reduceMotion.matches) {
    marquee.dataset.state = "playing";
    marqueeToggle.hidden = false;     // the pause control only appears when there's motion to pause
    marqueeToggle.addEventListener("click", handleToggle);
}
