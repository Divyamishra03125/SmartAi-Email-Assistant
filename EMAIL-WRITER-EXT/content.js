// AI Email Writer - Gmail Content Script
// Injects an "AI Reply" button into Gmail's compose/reply toolbar
// and calls the Spring Boot backend to generate a reply.

const API_URL = "http://localhost:8080/api/email/generate";

// ─── Helpers ────────────────────────────────────────────────────────────────

/**
 * Read the email thread that is currently open (the last message body).
 */
function getEmailContent() {
  const messages = document.querySelectorAll(".a3s.aiL, .a3s.aXjCH");
  if (!messages || messages.length === 0) return "";
  const lastMessage = messages[messages.length - 1];
  return lastMessage.innerText.trim();
}

/**
 * Insert text into a Gmail compose body (contenteditable div).
 */
function insertReplyIntoCompose(composeBox, replyText) {
  composeBox.focus();
  composeBox.innerHTML = "";
  const lines = replyText.split("\n");
  lines.forEach((line) => {
    const div = document.createElement("div");
    div.innerText = line === "" ? "\u00A0" : line;
    composeBox.appendChild(div);
  });
}

// ─── Button Injection ────────────────────────────────────────────────────────

/**
 * Inject the AI Reply button + tone selector into a Gmail toolbar.
 * Uses data-ai-injected attribute to prevent duplicate injection.
 */
function injectAIButton(toolbar, composeBox) {
  // Avoid injecting twice into the same toolbar
  if (toolbar.dataset.aiInjected === "true") return;
  toolbar.dataset.aiInjected = "true";

  // Tone dropdown — use unique class (not id) to allow one per toolbar
  const toneSelect = document.createElement("select");
  toneSelect.className = "ai-tone-select";
  toneSelect.title = "Select reply tone";
  const tones = [
    { value: "", label: "Auto tone" },
    { value: "professional", label: "Professional" },
    { value: "casual", label: "Casual" },
    { value: "friendly", label: "Friendly" },
    { value: "formal", label: "Formal" },
    { value: "concise", label: "Concise" },
  ];
  tones.forEach((t) => {
    const opt = document.createElement("option");
    opt.value = t.value;
    opt.textContent = t.label;
    toneSelect.appendChild(opt);
  });

  // AI Reply button
  const btn = document.createElement("button");
  btn.className = "ai-reply-btn";
  btn.type = "button";
  btn.title = "Generate AI reply using Gemini";
  btn.innerHTML = '<span class="ai-btn-icon">✨</span> AI Reply';

  // Click handler
  btn.addEventListener("click", async () => {
    const emailContent = getEmailContent();
    if (!emailContent) {
      alert("Could not read the email content. Please open an email thread first.");
      return;
    }

    const tone = toneSelect.value;

    // Loading state
    btn.disabled = true;
    btn.innerHTML = '<span class="ai-btn-icon">⏳</span> Generating...';

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emailContent, tone }),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`${response.status}: ${errText}`);
      }

      const replyText = await response.text();
      insertReplyIntoCompose(composeBox, replyText);
    } catch (err) {
      console.error("[AI Email Writer] Error:", err);
      alert("Error: " + err.message);
    } finally {
      btn.disabled = false;
      btn.innerHTML = '<span class="ai-btn-icon">✨</span> AI Reply';
    }
  });

  // Insert into toolbar
  toolbar.insertBefore(btn, toolbar.firstChild);
  toolbar.insertBefore(toneSelect, toolbar.firstChild);
}

// ─── DOM Observer ────────────────────────────────────────────────────────────

/**
 * Watch for Gmail compose windows and inject buttons.
 * Only injects into ONE toolbar per compose window to avoid duplicates.
 */
function observeGmail() {
  const observer = new MutationObserver(() => {
    // Find all compose/reply windows
    const composeWindows = document.querySelectorAll(".aHU, .dw, form.bAs");

    composeWindows.forEach((composeWindow) => {
      // Skip if already processed this compose window
      if (composeWindow.dataset.aiProcessed === "true") return;

      const composeBox =
        composeWindow.querySelector(".Am.Al.editable") ||
        composeWindow.querySelector("[contenteditable='true']");

      if (!composeBox) return;

      // Find the FIRST available toolbar in this compose window only
      const toolbar =
        composeWindow.querySelector(".btC") ||
        composeWindow.querySelector(".aDh");

      if (!toolbar) return;

      composeWindow.dataset.aiProcessed = "true";
      injectAIButton(toolbar, composeBox);
    });
  });

  observer.observe(document.body, { childList: true, subtree: true });
}

// Start observing
observeGmail();
