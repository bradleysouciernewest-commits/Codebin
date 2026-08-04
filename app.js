const STORAGE_KEY = "codebin-repositories";

const starterRepositories = [
  {
    id: crypto.randomUUID(),
    name: "hello-codebin",
    files: [
      {
        id: crypto.randomUUID(),
        name: "index.html",
        content: `<main class="card">
  <h1>Hello, Codebin!</h1>
  <p>Create repositories, add files, and preview everything locally.</p>
  <button id="spark">Add sparkle</button>
</main>`
      },
      {
        id: crypto.randomUUID(),
        name: "styles.css",
        content: `body {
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
}`
      },
      {
        id: crypto.randomUUID(),
        name: "script.js",
        content: `document.querySelector("#spark").addEventListener("click", () => {
  document.body.insertAdjacentHTML("beforeend", "<span class='sparkle'>✨</span>");
});`
      }
    ]
  }
];

const repoList = document.querySelector("#repoList");
const fileList = document.querySelector("#fileList");
const activeRepoName = document.querySelector("#activeRepoName");
const activeFileName = document.querySelector("#activeFileName");
const codeEditor = document.querySelector("#codeEditor");
const preview = document.querySelector("#preview");
const status = document.querySelector("#status");
const newRepoButton = document.querySelector("#newRepoButton");
const newFileButton = document.querySelector("#newFileButton");
const repoDialog = document.querySelector("#repoDialog");
const fileDialog = document.querySelector("#fileDialog");
const repoForm = document.querySelector("#repoForm");
const fileForm = document.querySelector("#fileForm");
const repoNameInput = document.querySelector("#repoNameInput");
const fileNameInput = document.querySelector("#fileNameInput");
const cancelButtons = document.querySelectorAll(".dialog-cancel");

let repositories = loadRepositories();
let activeRepoId = repositories[0]?.id;
let activeFileId = repositories[0]?.files[0]?.id;

function loadRepositories() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) {
    return starterRepositories;
  }

  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : starterRepositories;
  } catch {
    return starterRepositories;
  }
}

function saveRepositories(message = "Saved") {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(repositories));
  status.textContent = `${message} ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
}

function getActiveRepo() {
  return repositories.find((repo) => repo.id === activeRepoId);
}

function getActiveFile() {
  return getActiveRepo()?.files.find((file) => file.id === activeFileId);
}

function getFileType(fileName) {
  const extension = fileName.split(".").pop()?.toLowerCase();

  if (extension === "html" || extension === "htm") return "html";
  if (extension === "css") return "css";
  if (extension === "js" || extension === "mjs") return "js";
  return "text";
}

function createFile(name) {
  const type = getFileType(name);
  const templates = {
    html: "<section>\n  <h1>New page</h1>\n</section>",
    css: "body {\n  font-family: system-ui, sans-serif;\n}",
    js: "console.log(\"Hello from Codebin\");",
    text: ""
  };

  return {
    id: crypto.randomUUID(),
    name,
    content: templates[type]
  };
}

function renderLists() {
  repoList.innerHTML = repositories.map((repo) => `
    <button class="list-item ${repo.id === activeRepoId ? "active" : ""}" type="button" data-repo-id="${repo.id}">
      <span>${repo.name}</span>
      <small>${repo.files.length} file${repo.files.length === 1 ? "" : "s"}</small>
    </button>
  `).join("");

  const activeRepo = getActiveRepo();
  activeRepoName.textContent = activeRepo ? activeRepo.name : "No repository selected";

  fileList.innerHTML = activeRepo?.files.map((file) => `
    <button class="list-item ${file.id === activeFileId ? "active" : ""}" type="button" data-file-id="${file.id}">
      <span>${file.name}</span>
      <small>${getFileType(file.name)}</small>
    </button>
  `).join("") || "<p class='empty'>Add a file to start editing.</p>";
}

function renderEditor() {
  const activeFile = getActiveFile();
  activeFileName.textContent = activeFile?.name || "Select a file";
  codeEditor.value = activeFile?.content || "";
  codeEditor.disabled = !activeFile;
}

function renderPreview() {
  const activeRepo = getActiveRepo();
  const files = activeRepo?.files || [];
  const html = files.filter((file) => getFileType(file.name) === "html").map((file) => file.content).join("\n");
  const css = files.filter((file) => getFileType(file.name) === "css").map((file) => file.content).join("\n");
  const js = files.filter((file) => getFileType(file.name) === "js").map((file) => file.content).join("\n");

  preview.srcdoc = `<!doctype html>
<html>
  <head><style>${css}</style></head>
  <body>${html}<script>${js}<\/script></body>
</html>`;
}

function renderApp() {
  renderLists();
  renderEditor();
  renderPreview();
}

repoList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-repo-id]");
  if (!button) return;

  activeRepoId = button.dataset.repoId;
  activeFileId = getActiveRepo()?.files[0]?.id;
  renderApp();
});

fileList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-file-id]");
  if (!button) return;

  activeFileId = button.dataset.fileId;
  renderApp();
});

codeEditor.addEventListener("input", () => {
  const activeFile = getActiveFile();
  if (!activeFile) return;

  activeFile.content = codeEditor.value;
  renderPreview();
  saveRepositories();
});

newRepoButton.addEventListener("click", () => {
  repoNameInput.value = "";
  repoDialog.showModal();
  repoNameInput.focus();
});

newFileButton.addEventListener("click", () => {
  if (!getActiveRepo()) return;

  fileNameInput.value = "";
  fileDialog.showModal();
  fileNameInput.focus();
});

repoForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = repoNameInput.value.trim();
  if (!name) return;

  const file = createFile("index.html");
  const repo = { id: crypto.randomUUID(), name, files: [file] };
  repositories.push(repo);
  activeRepoId = repo.id;
  activeFileId = file.id;
  repoDialog.close();
  saveRepositories("Created repository");
  renderApp();
});

fileForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const activeRepo = getActiveRepo();
  const name = fileNameInput.value.trim();
  if (!activeRepo || !name) return;

  const file = createFile(name);
  activeRepo.files.push(file);
  activeFileId = file.id;
  fileDialog.close();
  saveRepositories("Added file");
  renderApp();
});

cancelButtons.forEach((button) => {
  button.addEventListener("click", () => button.closest("dialog").close());
});

renderApp();
saveRepositories("Ready");
