// Commissions page script (an ES module).
// Connects the page's "Palette style" select (outside the component) to <palette-helper>.
import { MODES } from "./palette-helper.js";

const helper = document.querySelector("palette-helper");
const modeSelect = document.querySelector("#palette-mode");

// The select changes the component's observed "mode" attribute
function handleModeChange() {
  if (MODES.includes(modeSelect.value)) {
    helper.setAttribute("mode", modeSelect.value);
  }
}

// The component's custom event keeps the select in sync (for example, after a restored preference)
function handlePaletteChange(event) {
  modeSelect.value = event.detail.mode;
}

if (helper && modeSelect) {
  modeSelect.value = helper.mode;
  modeSelect.addEventListener("change", handleModeChange);
  helper.addEventListener("palette-change", handlePaletteChange);
  modeSelect.closest(".palette-controls").hidden = false;
}
