const STORAGE_KEY = "codebin-project";

const demoProject = {
  html: `<main class="card">
  <h1>Hello, Codebin!</h1>
  <p>Edit the code on the left. Your work saves locally in this browser.</p>
  <button id="spark">Add sparkle</button>
</main>`,
  css: `body {
  min-height: 100vh;
  display: grid;
  place-items: center;
  margin: 0;
  background: linear-gradient(135deg, #8b5cf6, #06b6d4);
  color: #111827;
  font-family: system-ui, sans-serif;
}
.card {
  max-width: 34rem;
  padding: 2rem;
  border-radius: 1.5rem;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 1rem 3rem rgba(0, 0, 0, 0.2);
}
button {
  border: 0;
  border-radius: 999px;
  padding: 0.7rem 1rem;
  background: #111827;
  color: white;
}`,
  js: `document.querySelector("#spark").addEventListener("click", () => {
  document.body.insertAdjacentHTML("beforeend", "<span class='sparkle'>✨</span>");
});`
};

const editors = {
  html: document.querySelector("#htmlEditor"),
  css: document.querySelector("#cssEditor"),
  js: document.querySelector("#jsEditor")
};
const preview = document.querySelector("#preview");
const status = document.querySelector("#status");
const saveButton = document.querySelector("#saveButton");
const resetButton = document.querySelector("#resetButton");

function loadProject() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved && typeof saved === "object" ? { ...demoProject, ...saved } : demoProject;
  } catch {
    return demoProject;
  }
}

function getProject() {
  return {
    html: editors.html.value,
    css: editors.css.value,
    js: editors.js.value
  };
}

function renderPreview() {
  const { html, css, js } = getProject();
  preview.srcdoc = `<!doctype html>
<html>
  <head><style>${css}</style></head>
  <body>${html}<script>${js}<\/script></body>
</html>`;
}

function saveProject() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(getProject()));
  status.textContent = `Saved ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
}

function hydrate(project) {
  editors.html.value = project.html;
  editors.css.value = project.css;
  editors.js.value = project.js;
  renderPreview();
}

Object.values(editors).forEach((editor) => {
  editor.addEventListener("input", () => {
    renderPreview();
    saveProject();
  });
});

saveButton.addEventListener("click", saveProject);
resetButton.addEventListener("click", () => {
  hydrate(demoProject);
  saveProject();
});

hydrate(loadProject());
