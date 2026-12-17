// ===== Mobile menu =====
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

function setMenu(open) {
    navLinks.classList.toggle("open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menuToggle.firstElementChild.className = open ? "fas fa-xmark" : "fas fa-bars";
}

menuToggle.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
navLinks.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

// ===== Highlight the nav link of the section on screen =====
const sections = document.querySelectorAll("main section[id]");
const links = document.querySelectorAll(".nav-links a:not(.nav-cta)");

const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
        });
    });
}, { rootMargin: "-45% 0px -50% 0px" });

sections.forEach((section) => sectionObserver.observe(section));

// ===== Back-to-top button =====
const toTop = document.getElementById("toTop");
window.addEventListener("scroll", () => {
    toTop.classList.toggle("show", window.scrollY > 600);
}, { passive: true });

// ===== Project links that have no real URL yet =====
// Delete the data-pending attribute in index.html once you add a real link.
document.querySelectorAll("a[data-pending]").forEach((link) => {
    link.classList.add("pending");
    link.setAttribute("aria-disabled", "true");
    link.title = "Link coming soon";
    link.textContent += " (coming soon)";
    link.addEventListener("click", (e) => e.preventDefault());
});

// ===== Contact form (sends through Formspree) =====
const form = document.getElementById("contactForm");
const statusBox = document.getElementById("formStatus");
const submitBtn = document.getElementById("submitBtn");

function showStatus(message, type) {
    statusBox.textContent = message;
    statusBox.className = type;
}

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // 1. Validate the fields
    let firstInvalid = null;
    form.querySelectorAll("input[required], textarea[required]").forEach((field) => {
        const bad = !field.value.trim() || (field.type === "email" && !field.checkValidity());
        field.classList.toggle("invalid", bad);
        if (bad && !firstInvalid) firstInvalid = field;
    });
    if (firstInvalid) {
        showStatus("Please fill in every field with valid details.", "error");
        firstInvalid.focus();
        return;
    }

    // 2. Stop early if Formspree has not been set up yet
    if (form.action.includes("YOUR_FORM_ID")) {
        showStatus("The form is not connected yet. Email me directly at aryanrai5764@gmail.com.", "error");
        return;
    }

    // 3. Send the message and report the real result
    submitBtn.disabled = true;
    showStatus("Sending...", "");

    try {
        const response = await fetch(form.action, {
            method: "POST",
            body: new FormData(form),
            headers: { Accept: "application/json" }
        });

        if (response.ok) {
            form.reset();
            showStatus("Message sent. I'll reply to your email soon.", "ok");
        } else {
            const data = await response.json().catch(() => ({}));
            const detail = data.errors ? data.errors.map((err) => err.message).join(", ") : "";
            showStatus("Could not send your message. " + detail, "error");
        }
    } catch (error) {
        showStatus("Network error. Check your connection or email me at aryanrai5764@gmail.com.", "error");
    } finally {
        submitBtn.disabled = false;
    }
});

form.addEventListener("input", (e) => e.target.classList.remove("invalid"));
