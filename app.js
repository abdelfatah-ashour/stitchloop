// Stitchloop concept demo. Every interaction runs locally: no network
// requests, no storage, no AI calls.

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

/* ------------------------------------------------------------------ data */

const SAMPLES = {
  loop: {
    name: "Loop tee in chalk",
    shape: "#shape-tee",
    motif: "#motif-loop",
    body: "var(--garment-chalk)",
    print: "var(--garment-cobalt)",
  },
  rings: {
    name: "Rings tee in ink",
    shape: "#shape-tee",
    motif: "#motif-rings",
    body: "var(--garment-ink)",
    print: "var(--garment-chalk)",
  },
  grid: {
    name: "Grid hoodie in stone",
    shape: "#shape-hoodie",
    motif: "#motif-grid",
    body: "var(--garment-stone)",
    print: "var(--garment-ink)",
  },
};

const STEPS = [
  {
    title: "Write",
    copy: "Describe the garment in a sentence or two: the cut, the colour, what goes on it and who it is for. Plain words are enough.",
  },
  {
    title: "Draft",
    copy: "Within a day you get three flat drawings with fabric and print notes. Pick one, or ask for changes the same way you wrote the brief.",
  },
  {
    title: "Sample",
    copy: "We sew one piece and post it to you. Check the fit, the stitching and the print before anything else is cut.",
  },
  {
    title: "Sew",
    copy: "Approve the sample and choose a run size, from 12 pieces upward. The whole run is cut and sewn as one batch.",
  },
  {
    title: "Ship",
    copy: "Pieces are folded, tagged and posted to you, or straight to each person who ordered one.",
  },
];

const COMPARISONS = [
  {
    label: "On your own",
    heading: "You chase every supplier.",
    detail:
      "You find a mill, a cutter and a printer, wait on three sets of quotes, and post samples back and forth between them.",
  },
  {
    label: "Through a print shop",
    heading: "You get stock blanks with a print.",
    detail:
      "Quick and familiar, but you pick from shirts already on the shelf. Your own cut, fabric or label is usually off the table.",
  },
  {
    label: "With a hired team",
    heading: "You run a small factory office.",
    detail:
      "Full control, paid for with salaries, sampling budgets and stock to store before a single piece sells.",
  },
];

const MESSAGES = {
  ideaResult: (text) =>
    `Brief drafted on this page: “${text}”. No AI request or order was sent: this is a concept demo.`,
  localForm: "This is a concept demo, so no reminder is scheduled. Nothing was sent or saved.",
};

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* --------------------------------------------------------------- helpers */

/** Mark one button in a group as pressed and the rest as not pressed. */
function setPressed(buttons, active) {
  buttons.forEach((button) =>
    button.setAttribute("aria-pressed", String(button === active)),
  );
}

/** Wire a group of aria-pressed buttons; onSelect receives the dataset key. */
function initPressedGroup(selector, dataKey, onSelect) {
  const buttons = $$(selector);
  buttons.forEach((button) =>
    button.addEventListener("click", () => {
      setPressed(buttons, button);
      onSelect(button.dataset[dataKey]);
    }),
  );
}

/* ------------------------------------------------------------ navigation */

function initSkipLink() {
  const link = $(".skip-link");
  const main = $("#main");
  link?.addEventListener("click", () => main?.focus());
}

function initMenu() {
  const toggle = $(".menu-toggle");
  const nav = $("#site-nav");
  if (!toggle || !nav) return;

  const setOpen = (open) => {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };

  toggle.addEventListener("click", () =>
    setOpen(toggle.getAttribute("aria-expanded") !== "true"),
  );
  $$("a", nav).forEach((link) =>
    link.addEventListener("click", () => setOpen(false)),
  );
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setOpen(false);
      toggle.focus();
    }
  });
}

/* --------------------------------------------------------------- dialogs */

function isOutside(event, element) {
  const r = element.getBoundingClientRect();
  return (
    event.clientX < r.left ||
    event.clientX > r.right ||
    event.clientY < r.top ||
    event.clientY > r.bottom
  );
}

function initDialogs() {
  $$("[data-open-dialog]").forEach((opener) =>
    opener.addEventListener("click", () =>
      document.getElementById(opener.dataset.openDialog)?.showModal(),
    ),
  );
  $$("[data-close]").forEach((button) =>
    button.addEventListener("click", () => button.closest("dialog")?.close()),
  );
  // Escape is handled natively by <dialog>; close on backdrop clicks too.
  $$("dialog").forEach((dialog) =>
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog && isOutside(event, dialog)) dialog.close();
    }),
  );
}

/* ------------------------------------------------------------ idea form */

function showFieldError(field, error, show) {
  error.hidden = !show;
  if (show) field.setAttribute("aria-invalid", "true");
  else field.removeAttribute("aria-invalid");
}

function setLoading(button, loading) {
  button.disabled = loading;
  if (loading) button.setAttribute("aria-busy", "true");
  else button.removeAttribute("aria-busy");
}

function initIdeaForm() {
  const form = $("#idea");
  if (!form) return;
  const field = $("#idea-text", form);
  const error = $("#idea-error", form);
  const result = $("#idea-result", form);
  const submit = $("button[type=submit]", form);

  field.addEventListener("input", () => {
    if (field.value.trim()) showFieldError(field, error, false);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = field.value.trim();

    if (!text) {
      result.textContent = "";
      showFieldError(field, error, true);
      field.focus();
      return;
    }

    showFieldError(field, error, false);
    setLoading(submit, true);
    const delay = prefersReducedMotion() ? 0 : 350;
    window.setTimeout(() => {
      result.textContent = MESSAGES.ideaResult(text);
      setLoading(submit, false);
    }, delay);
  });
}

/* ------------------------------------------------------- sample preview */

function renderSample(key) {
  const sample = SAMPLES[key];
  const svg = $("#preview-garment");
  if (!sample || !svg) return;

  svg.style.setProperty("--body", sample.body);
  svg.style.setProperty("--print", sample.print);
  svg.dataset.design = key;
  svg.setAttribute("aria-label", `Preview: ${sample.name}`);
  $("#preview-shape").setAttribute("href", sample.shape);
  $("#preview-motif").setAttribute("href", sample.motif);
  $("#preview-caption").textContent =
    `${sample.name}. Drawings are illustrative; samples are sewn to your measurements.`;

  // Restart the swap animation so the change is visible.
  svg.classList.remove("is-swapping");
  void svg.getBoundingClientRect();
  svg.classList.add("is-swapping");
}

function initSampleSwitcher() {
  initPressedGroup("[data-sample]", "sample", renderSample);
}

/* --------------------------------------------------------------- process */

function renderStep(index) {
  const step = STEPS[Number(index)];
  if (!step) return;
  $("[data-testid=step-number]").textContent = String(Number(index) + 1).padStart(2, "0");
  $("#step-title").textContent = step.title;
  $("#step-copy").textContent = step.copy;
}

function initProcess() {
  initPressedGroup("[data-step]", "step", renderStep);
}

/* ------------------------------------------------------------ comparison */

function renderComparison(index) {
  const option = COMPARISONS[Number(index)];
  if (!option) return;
  $("[data-testid=compare-label]").textContent = option.label;
  $("#compare-heading").textContent = option.heading;
  $("[data-testid=compare-detail]").textContent = option.detail;
}

function initComparison() {
  initPressedGroup("[data-compare]", "compare", renderComparison);
}

/* ------------------------------------------------------ demo-only forms */

function initLocalForms() {
  $$("[data-local-form]").forEach((form) =>
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const status = $("[role=status]", form);
      if (status) status.textContent = MESSAGES.localForm;
      form.reset();
    }),
  );
}

/* ------------------------------------------------------------------ boot */

initSkipLink();
initMenu();
initDialogs();
initIdeaForm();
initSampleSwitcher();
initProcess();
initComparison();
initLocalForms();
