const emailEl = document.getElementById("email");
const form = document.getElementById("form");
const status = document.getElementById("status");
const live = document.getElementById("live");
const copyBtn = document.getElementById("copyBtn");
const clearBtn = document.getElementById("clearBtn");

function showStatus(message, ok = true) {
  status.style.display = "block";
  status.className = "status " + (ok ? "ok" : "err");
  status.textContent = message;
}
function showLive(message, ok = null) {
  live.style.display = "block";
  live.textContent = message;
  live.style.color = ok === null ? "" : ok ? "var(--accent)" : "var(--danger)";
}

function validateEmail(email) {
  const trimmed = email.trim();
  if (trimmed === "")
    return { ok: false, message: "Your email cannot be blank." };
  if (trimmed.indexOf(" ") !== -1)
    return { ok: false, message: "Email must not contain spaces." };
  const atCount = (trimmed.match(/@/g) || []).length;
  if (atCount !== 1)
    return { ok: false, message: 'Email must contain exactly one "@" symbol.' };

  const [username, domain] = trimmed.split("@");
  if (!username || !domain)
    return { ok: false, message: 'There must be text on both sides of "@".' };
  if (domain.toLowerCase() !== "gmail.com")
    return { ok: false, message: "Only @gmail.com addresses are allowed." };

  // Total length checks
  if (trimmed.length < 3 || trimmed.length > 64)
    return {
      ok: false,
      message: "Total length must be between 3 and 64 characters.",
    };
  if (username.length < 1 || username.length > 63)
    return {
      ok: false,
      message: "Username length must be 1 to 63 characters.",
    };

  // Allowed characters: letters, digits, ., _
  if (!/^[A-Za-z0-9._]+$/.test(username))
    return {
      ok: false,
      message:
        "Username can contain only letters, digits, dot (.) and underscore (_).",
    };

  // cannot start or end with dot
  if (username.startsWith(".") || username.endsWith("."))
    return {
      ok: false,
      message: "Username cannot start or end with a dot (.).",
    };

  // no consecutive dots
  if (username.includes(".."))
    return {
      ok: false,
      message: "Username cannot contain consecutive dots (..).",
    };

  // good
  // additional optional constraint: enforce at least 3 characters in username? We keep flexible but mention in UI.
  return { ok: true, message: "Gmail address format looks correct." };
}

// Debounced live validation
let timer = null;
emailEl.addEventListener("input", () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    const val = emailEl.value;
    const res = validateEmail(val);
    showLive(res.message, res.ok);
  }, 700);
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const val = emailEl.value;
  const res = validateEmail(val);
  if (res.ok) {
    showStatus("✅ " + res.message, true);
  } else {
    showStatus("✖ " + res.message, false);
  }
});

copyBtn.addEventListener("click", async () => {
  const val = emailEl.value.trim();
  if (!val) return showStatus("Nothing to copy.", false);
  try {
    await navigator.clipboard.writeText(val);
    showStatus("Copied to clipboard ✔", true);
  } catch (err) {
    showStatus("Copied failed — select and copy manually.", false);
  }
});

clearBtn.addEventListener("click", () => {
  emailEl.value = "";
  status.style.display = "none";
  live.textContent = "Type an email to see live results.";
  live.style.color = "";
  emailEl.focus();
});

// convenience: allow Enter from input
emailEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    form.dispatchEvent(new Event("submit"));
  }
});

// initial focus
emailEl.focus();
