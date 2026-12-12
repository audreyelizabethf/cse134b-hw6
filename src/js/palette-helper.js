// <palette-helper>: suggests colors that go with a base color, using The Color API.
// Attributes: base="#rrggbb" and mode="analogic | monochrome | complement | triad"
// Events: fires "palette-change" (detail: { base, mode }) whenever its settings change.
// This file is an ES module: it exports the class and the list of modes.

export const MODES = ["analogic", "monochrome", "complement", "triad"];
const HEX_PATTERN = /^#[0-9a-f]{6}$/i;
const STORAGE_KEY = "palette-helper";
const TIMEOUT_MS = 8000;

const template = document.createElement("template");
template.innerHTML = `
  <style>
    :host {
      display: block;
      padding: 1rem 1.25rem;
      border: 2px solid var(--palette-border, #dea3be);
      border-radius: var(--palette-radius, 10px);
      background-color: var(--palette-bg, #e3d9f6);
      color: var(--palette-text, #48273a);
    }

    :host([hidden]) {
      display: none;
    }

    label {
      font-weight: bold;
      margin-right: 0.5rem;
    }

    input,
    button {
      font: inherit;
      color: inherit;
      background-color: var(--palette-input-bg, #ffffff);
      border: 2px solid var(--palette-border, #dea3be);
      border-radius: 6px;
    }

    input[type="color"] {
      width: 3.5rem;
      height: 2.5rem;
      padding: 0.15rem;
      vertical-align: middle;
    }

    button {
      padding: 0.4rem 0.9rem;
      cursor: pointer;
    }

    input:focus-visible,
    button:focus-visible {
      outline: 3px solid var(--palette-focus, #77c6ff);
      outline-offset: 2px;
    }

    .status[data-state="error"] {
      color: var(--palette-error, #f94386);
      font-weight: bold;
    }

    .swatches {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(7rem, 1fr));
      gap: 0.75rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .swatch {
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      min-height: 6rem;
      padding: 0.6rem;
      border-radius: 8px;
      border: 1px solid rgb(0 0 0 / 0.15);
    }

    .swatch-name {
      font-weight: bold;
    }

    .swatch-hex {
      font-family: ui-monospace, monospace;
    }
  </style>

  <p>
    <label for="base">Base color</label>
    <input type="color" id="base" value="#dea3be">
  </p>
  <p class="status" role="status"></p>
  <p><button type="button" class="retry" hidden>Try again</button></p>
  <ul class="swatches" aria-label="Suggested colors"></ul>
`;

export class PaletteHelper extends HTMLElement {
  static get observedAttributes() {
    return ["base", "mode"];
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.append(template.content.cloneNode(true));

    this.baseInput = this.shadowRoot.querySelector("#base");
    this.statusEl = this.shadowRoot.querySelector(".status");
    this.retryButton = this.shadowRoot.querySelector(".retry");
    this.list = this.shadowRoot.querySelector(".swatches");

    this.ready = false;
    this.controller = null;
    this.timer = null;

    // Named handlers (not anonymous functions) so disconnectedCallback can remove them
    this.handleBaseChange = this.handleBaseChange.bind(this);
    this.handleRetry = this.handleRetry.bind(this);
  }

  // Picking a new base color updates the attribute, which triggers a new request
  handleBaseChange() {
    this.setAttribute("base", this.baseInput.value);
  }

  handleRetry() {
    this.loadPalette();
    this.baseInput.focus();
  }

  // Getters keep invalid attribute values from ever reaching the API
  get base() {
    const value = this.getAttribute("base");
    return HEX_PATTERN.test(value) ? value.toLowerCase() : "#dea3be";
  }

  get mode() {
    const value = this.getAttribute("mode");
    return MODES.includes(value) ? value : "analogic";
  }

  connectedCallback() {
    this.baseInput.addEventListener("change", this.handleBaseChange);
    this.retryButton.addEventListener("click", this.handleRetry);

    // Restore the visitor's last choice, if there is one
    const saved = this.loadPreference();
    if (saved) {
      if (HEX_PATTERN.test(saved.base)) this.setAttribute("base", saved.base);
      if (MODES.includes(saved.mode)) this.setAttribute("mode", saved.mode);
    }

    this.baseInput.value = this.base;
    this.ready = true;
    this.announceChange();
    this.loadPalette();
  }

  // Clean up when removed from the page: listeners, the pending request, and the timer
  disconnectedCallback() {
    this.baseInput.removeEventListener("change", this.handleBaseChange);
    this.retryButton.removeEventListener("click", this.handleRetry);
    if (this.controller) this.controller.abort();
    clearTimeout(this.timer);
    this.controller = null;
    this.timer = null;
    this.ready = false;
  }

  attributeChangedCallback(name, oldValue, newValue) {
    // Ignore changes before the element is on the page, and changes that change nothing
    if (!this.ready || oldValue === newValue) return;

    if (name === "base") this.baseInput.value = this.base;
    this.savePreference();
    this.announceChange();
    this.loadPalette();
  }

  // Custom event so the page (or another component) can react to new settings
  announceChange() {
    this.dispatchEvent(new CustomEvent("palette-change", {
      detail: { base: this.base, mode: this.mode },
      bubbles: true,
    }));
  }

  loadPreference() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY));
    } catch (error) {
      return null;
    }
  }

  savePreference() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ base: this.base, mode: this.mode }));
    } catch (error) {
      console.warn("The palette preference could not be saved.");
    }
  }

  showStatus(message, state) {
    this.statusEl.textContent = message;
    this.statusEl.dataset.state = state;
    this.setAttribute("aria-busy", state === "loading" ? "true" : "false");
    this.retryButton.hidden = state !== "error";
  }

  async loadPalette() {
    // Cancel an earlier request still in progress so an old answer can't replace a newer one
    if (this.controller) this.controller.abort();
    const controller = new AbortController();
    this.controller = controller;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => controller.abort("timeout"), TIMEOUT_MS);

    const base = this.base;
    const mode = this.mode;
    this.showStatus(`Loading ${mode} colors for ${base}…`, "loading");

    const url = `https://www.thecolorapi.com/scheme?hex=${base.slice(1)}&mode=${mode}&count=5&format=json`;

    try {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) {
        throw new Error(`The color service answered with status ${response.status}.`);
      }

      const data = await response.json();
      const colors = this.checkColors(data);

      this.renderSwatches(colors);
      this.showStatus(`Showing ${colors.length} ${mode} colors based on ${base}.`, "done");
    } catch (error) {
      // A newer request replaced this one: stay quiet, the newer one reports its own status
      if (controller.signal.aborted && controller.signal.reason !== "timeout") return;

      this.list.replaceChildren();
      const reason = controller.signal.reason === "timeout"
        ? "The color service took too long to answer."
        : error.message;
      this.showStatus(`Couldn't load colors. ${reason}`, "error");
    } finally {
      if (this.controller === controller) {
        clearTimeout(this.timer);
        this.controller = null; // done with it, let it be garbage collected
      }
    }
  }

  // Check the API's answer before using any of it
  checkColors(data) {
    if (!data || !Array.isArray(data.colors)) {
      throw new Error("The color service sent an unexpected answer.");
    }

    const colors = data.colors
      .map((color) => ({
        hex: color?.hex?.value,
        name: color?.name?.value,
        textColor: color?.contrast?.value,
      }))
      .filter((color) => HEX_PATTERN.test(color.hex));

    if (colors.length === 0) {
      throw new Error("The color service didn't send any usable colors.");
    }

    return colors;
  }

  renderSwatches(colors) {
    const items = colors.map((color) => {
      const item = document.createElement("li");
      item.className = "swatch";
      item.style.backgroundColor = color.hex;
      item.style.color = HEX_PATTERN.test(color.textColor) ? color.textColor : "#000000";

      // textContent, never innerHTML, so API text is shown as text only
      const name = document.createElement("span");
      name.className = "swatch-name";
      name.textContent = typeof color.name === "string" ? color.name : "Unnamed color";

      const hex = document.createElement("span");
      hex.className = "swatch-hex";
      hex.textContent = color.hex.toUpperCase();

      item.append(name, hex);
      return item;
    });

    this.list.replaceChildren(...items);
  }
}

if (!customElements.get("palette-helper")) {
  customElements.define("palette-helper", PaletteHelper);
}
