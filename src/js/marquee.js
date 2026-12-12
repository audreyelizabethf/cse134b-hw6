// ===== New Pieces marquee =====
// Progressive enhancement: without this script (or with reduced motion),
// New Pieces stays a normal scrollable row.
const marquee = document.querySelector(".marquee");
const marqueeToggle = document.querySelector("#marquee-toggle");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (marquee && marqueeToggle && !reduceMotion.matches) {
    marquee.classList.add("is-animated");
    marqueeToggle.hidden = false;     // the pause control only appears when there's motion to pause

    marqueeToggle.addEventListener("click", () => {
        const paused = marquee.classList.toggle("is-paused");   // toggle() returns the new state
        marqueeToggle.textContent = paused ? "Play scrolling" : "Pause scrolling";
    });
}
