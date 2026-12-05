const pageTitles = {
  home: "Overview",
  community: "Train community",
  swaps: "Seat exchange",
  safety: "Safety & help",
  services: "Journey services",
};

const toast = document.querySelector("#toast");
const dialog = document.querySelector("#app-dialog");
const dialogContent = document.querySelector("#dialog-content");
let toastTimeout;

document.querySelector("#today-label").textContent = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
}).format(new Date());

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("visible"), 3200);
}

function goToPage(pageName) {
  if (!pageTitles[pageName]) return;

  document.querySelectorAll(".page").forEach((page) => {
    page.classList.toggle("active", page.dataset.page === pageName);
  });
  document.querySelectorAll("[data-page-link]").forEach((link) => {
    const active = link.dataset.pageLink === pageName;
    link.classList.toggle("active", active);
    if (link.matches("button")) link.setAttribute("aria-current", active ? "page" : "false");
  });
  document.querySelector("#page-title").textContent = pageTitles[pageName];
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.addEventListener("click", (event) => {
  const pageLink = event.target.closest("[data-page-link]");
  if (pageLink) goToPage(pageLink.dataset.pageLink);

  const toastButton = event.target.closest("[data-toast]");
  if (toastButton) showToast(toastButton.dataset.toast);

  const assistantButton = event.target.closest("[data-open-assistant]");
  if (assistantButton) openAssistant();

  const alertButton = event.target.closest("[data-alert]");
  if (alertButton) openAlertDialog(alertButton.dataset.alert);

  const serviceButton = event.target.closest("[data-service]");
  if (serviceButton) showToast(`${serviceButton.dataset.service} will be available when service partners are connected.`);

  const swapButton = event.target.closest(".swap-action");
  if (swapButton) showToast("Exchange requests will be sent when community accounts are connected.");

  const focusButton = event.target.closest("[data-focus-pnr]");
  if (focusButton) {
    goToPage("home");
    document.querySelector("#pnr-input").focus({ preventScroll: true });
    document.querySelector("#pnr-card").scrollIntoView({ behavior: "smooth", block: "center" });
  }
});

document.querySelector("#pnr-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.querySelector("#pnr-input");
  const message = document.querySelector("#pnr-message");
  if (!/^\d{10}$/.test(input.value.trim())) {
    message.textContent = "Please enter a valid 10-digit PNR number.";
    input.focus();
    return;
  }
  message.textContent = "This is a demo — your PNR has not been verified. Connect a railway PNR service to look up this journey.";
  showToast("Live PNR lookup isn’t connected yet. Your journey details are not verified.");
});

document.querySelector("#ticket-upload").addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;
  const message = document.querySelector("#pnr-message");
  message.textContent = `${file.name} selected. Ticket details will appear here when OCR is connected.`;
  showToast("Ticket selected. Automatic extraction isn’t connected in this demo.");
  event.target.value = "";
});

document.querySelector("#chat-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.querySelector("#chat-input");
  const text = input.value.trim();
  if (!text) return;

  const message = document.createElement("div");
  message.className = "message message-mine";
  const avatar = document.createElement("span");
  avatar.className = "avatar avatar-indigo";
  avatar.textContent = "A";
  const content = document.createElement("div");
  const meta = document.createElement("div");
  meta.className = "message-meta";
  const name = document.createElement("strong");
  name.textContent = "You";
  const location = document.createElement("span");
  location.textContent = "H1 · just now";
  meta.append(name, location);
  const bubble = document.createElement("div");
  bubble.className = "message-bubble";
  bubble.textContent = text;
  content.append(meta, bubble);
  message.append(avatar, content);
  document.querySelector("#messages").append(message);
  input.value = "";
  message.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

document.querySelectorAll(".topic-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".topic-chip").forEach((item) => item.classList.remove("selected"));
    chip.classList.add("selected");
    if (chip.textContent !== "All messages") {
      showToast("Topic filtering will be available when community messaging is connected.");
    }
  });
});

document.querySelector("#topic-button").addEventListener("click", () => {
  showToast("Topic discussions will be available when community messaging is connected.");
});

function filterSwapRequests() {
  const coach = document.querySelector("#coach-filter").value;
  const berth = document.querySelector("#berth-filter").value;
  let visibleCount = 0;
  document.querySelectorAll(".swap-card").forEach((card) => {
    const matches = (coach === "all" || card.dataset.coach === coach)
      && (berth === "all" || card.dataset.berth === berth);
    card.classList.toggle("hidden", !matches);
    if (matches) visibleCount += 1;
  });
  document.querySelector("#swap-empty").classList.toggle("hidden", visibleCount > 0);
}

document.querySelector("#coach-filter").addEventListener("change", filterSwapRequests);
document.querySelector("#berth-filter").addEventListener("change", filterSwapRequests);
document.querySelector("#new-request-button").addEventListener("click", openSwapDialog);

function showDialog(content) {
  dialogContent.replaceChildren(content);
  if (!dialog.open) dialog.showModal();
}

function makeDialogHeading(icon, title, description, alert = false) {
  const wrapper = document.createElement("div");
  const iconElement = document.createElement("span");
  iconElement.className = `dialog-icon${alert ? " alert" : ""}`;
  iconElement.textContent = icon;
  const heading = document.createElement("h2");
  heading.textContent = title;
  const paragraph = document.createElement("p");
  paragraph.textContent = description;
  wrapper.append(iconElement, heading, paragraph);
  return wrapper;
}

function openAlertDialog(type) {
  const isMedical = type === "medical";
  const content = document.createElement("div");
  content.append(makeDialogHeading(
    isMedical ? "✚" : "♡",
    isMedical ? "Request medical help?" : "Ask nearby travellers?",
    isMedical
      ? "This demo will not notify other passengers, railway staff, or emergency services. For urgent help, call 112 or railway assistance at 139."
      : "This demo cannot share your location or alert passengers. For urgent help, call 112 or railway assistance at 139.",
    true,
  ));
  const actions = document.createElement("div");
  actions.className = "dialog-actions";
  const cancel = document.createElement("button");
  cancel.className = "outline-button";
  cancel.textContent = "Not now";
  cancel.addEventListener("click", () => dialog.close());
  const call = document.createElement("a");
  call.className = "primary-button";
  call.href = "tel:112";
  call.textContent = "Call emergency services";
  actions.append(cancel, call);
  content.append(actions);
  showDialog(content);
}

function openSwapDialog() {
  const content = document.createElement("div");
  content.append(makeDialogHeading("⇄", "Post a seat request", "Tell fellow travellers what would make your journey more comfortable."));
  const form = document.createElement("form");
  form.className = "dialog-form";
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    dialog.close();
    showToast("Your request is ready to post when community accounts are connected.");
  });
  const coach = document.createElement("select");
  coach.setAttribute("aria-label", "Coach");
  coach.innerHTML = '<option value="">Choose your coach</option><option>H1</option><option>B3</option><option>A2</option>';
  const berth = document.createElement("select");
  berth.setAttribute("aria-label", "Berth type");
  berth.innerHTML = '<option value="">Choose berth type</option><option>Lower</option><option>Upper</option><option>Side lower</option><option>Window</option>';
  const details = document.createElement("textarea");
  details.placeholder = "What kind of exchange would help?";
  details.required = true;
  details.maxLength = 240;
  const submit = document.createElement("button");
  submit.type = "submit";
  submit.className = "primary-button";
  submit.textContent = "Preview request →";
  form.append(coach, berth, details, submit);
  content.append(form);
  showDialog(content);
}

function openAssistant() {
  const content = document.createElement("div");
  content.append(makeDialogHeading("✳", "Hi, I’m Sathi.", "I can help with general travel questions. Live train and station information isn’t connected yet."));
  const messages = document.createElement("div");
  messages.className = "assistant-messages";
  const welcome = document.createElement("div");
  welcome.className = "assistant-message";
  welcome.textContent = "Try asking for a journey tip, station information, or a travel FAQ.";
  messages.append(welcome);
  const form = document.createElement("form");
  form.className = "assistant-input-row";
  const input = document.createElement("input");
  input.placeholder = "Ask a travel question...";
  input.maxLength = 300;
  input.setAttribute("aria-label", "Ask Sathi a travel question");
  const send = document.createElement("button");
  send.className = "send-button";
  send.type = "submit";
  send.setAttribute("aria-label", "Send question");
  send.textContent = "↑";
  form.append(input, send);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) return;
    const userMessage = document.createElement("div");
    userMessage.className = "assistant-message user-message";
    userMessage.textContent = question;
    const answer = document.createElement("div");
    answer.className = "assistant-message";
    answer.textContent = "I can’t check live railway data just yet. For the latest train information, use official Indian Railways services or ask your train community.";
    messages.append(userMessage, answer);
    input.value = "";
    messages.scrollTop = messages.scrollHeight;
  });
  content.append(messages, form);
  showDialog(content);
  input.focus();
}
