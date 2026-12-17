"use strict";

/* ---------- Helpers ---------- */
const $ = (id) => document.getElementById(id);

/* ---------- Theme (remembered between visits) ---------- */
const themeBtn = $("themeBtn");
const themeIcon = $("themeIcon");

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const dark = theme === "dark";
  themeIcon.textContent = dark ? "☀️" : "🌙";
  themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
}

let savedTheme = null;
try { savedTheme = localStorage.getItem("theme"); } catch (e) {}
applyTheme(savedTheme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));

themeBtn.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
  try { localStorage.setItem("theme", next); } catch (e) {}
});

/* ---------- Mobile menu ---------- */
const menuBtn = $("menuBtn");
const nav = $("nav");

menuBtn.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open);
});
nav.addEventListener("click", (e) => {
  if (e.target.tagName === "A") {
    nav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  }
});

/* ---------- Live clock ---------- */
function updateClock() {
  $("clock").textContent = '"' + new Date().toLocaleTimeString() + '"';
}
setInterval(updateClock, 1000);
updateClock();

/* ---------- Welcome button ---------- */
$("welcomeBtn").addEventListener("click", () => {
  $("message").textContent = "> Welcome to my website, my friend!";
});

/* ---------- Typing effect ---------- */
const words = ["look good.", "work on phones.", "feel alive.", "use the MERN stack."];
const typedEl = $("typed");
let w = 0, c = 0, deleting = false;

function type() {
  const word = words[w];
  typedEl.textContent = word.slice(0, c);

  if (!deleting && c < word.length) { c++; return setTimeout(type, 90); }
  if (!deleting) { deleting = true; return setTimeout(type, 1400); }
  if (c > 0) { c--; return setTimeout(type, 45); }

  deleting = false;
  w = (w + 1) % words.length;
  setTimeout(type, 300);
}
if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
  typedEl.textContent = words[0];
} else {
  type();
}

/* ---------- Skill bars fill when visible ---------- */
const skillObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const level = entry.target.dataset.level;
      entry.target.querySelector(".bar div").style.width = level + "%";
      skillObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.4 });
document.querySelectorAll(".skill").forEach((s) => skillObserver.observe(s));

/* ---------- Active nav link while scrolling ---------- */
const links = [...nav.querySelectorAll("a")];
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id));
    }
  });
}, { rootMargin: "-45% 0px -50% 0px" });
links.forEach((a) => {
  const section = document.querySelector(a.getAttribute("href"));
  if (section) sectionObserver.observe(section);
});

/* ---------- Student table (data + search) ---------- */
const students = [
  { name: "Jay Chauhan", course: "HTML", marks: 99 },
  { name: "Raj", course: "CSS", marks: 85 },
  { name: "Jay Chauhan", course: "Full Stack", marks: 99 },
  { name: "Jay Chauhan", course: "MERN Stack", marks: 99 }
];

const body = $("studentBody");
const count = $("studentCount");

function renderStudents(list) {
  body.innerHTML = "";
  list.forEach((s) => {
    const tr = document.createElement("tr");
    [s.name, s.course].forEach((text) => {
      const td = document.createElement("td");
      td.textContent = text;
      tr.appendChild(td);
    });
    const marks = document.createElement("td");
    marks.textContent = s.marks;
    marks.className = "marks" + (s.marks >= 95 ? " top" : "");
    tr.appendChild(marks);
    body.appendChild(tr);
  });
  count.textContent = list.length
    ? "Showing " + list.length + " of " + students.length + " records."
    : "No student matches your search.";
}

$("search").addEventListener("input", (e) => {
  const q = e.target.value.trim().toLowerCase();
  renderStudents(students.filter((s) => (s.name + " " + s.course).toLowerCase().includes(q)));
});
renderStudents(students);

/* ---------- Contact form with validation ---------- */
const form = $("contactForm");

function setError(inputId, errorId, message) {
  $(errorId).textContent = message;
  const field = $(inputId).closest(".field");
  if (field) field.classList.toggle("invalid", Boolean(message));
  return !message;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = $("name").value.trim();
  const email = $("email").value.trim();
  const message = $("userMessage").value.trim();
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const valid = [
    setError("name", "nameError", name.length < 2 ? "Enter your name (at least 2 letters)." : ""),
    setError("email", "emailError", emailOk ? "" : "Enter a valid email like you@example.com."),
    setError("userMessage", "messageError", message.length < 5 ? "Write a short message (at least 5 characters)." : ""),
    setError("terms", "termsError", $("terms").checked ? "" : "Please accept the terms to continue.")
  ].every(Boolean);

  if (!valid) {
    $("formResult").textContent = "";
    return;
  }

  $("formResult").textContent = "Thank you, " + name + "! Your message has been sent.";
  form.reset();
});

/* ---------- Calculator ---------- */
function calculate(op) {
  const a = Number($("num1").value);
  const b = Number($("num2").value);
  let answer;

  if ($("num1").value === "" || $("num2").value === "") {
    answer = "Enter both numbers";
  } else if (op === "+") answer = a + b;
  else if (op === "-") answer = a - b;
  else if (op === "*") answer = a * b;
  else if (op === "/") answer = b !== 0 ? Math.round((a / b) * 1e6) / 1e6 : "Cannot divide by zero";

  $("result").textContent = "Result: " + answer;
}

document.querySelectorAll("[data-op]").forEach((btn) => {
  btn.addEventListener("click", () => calculate(btn.dataset.op));
});
$("clearCalc").addEventListener("click", () => {
  $("num1").value = "";
  $("num2").value = "";
  $("result").textContent = "Result: 0";
});

/* ---------- Back to top ---------- */
const toTop = $("toTop");
window.addEventListener("scroll", () => {
  toTop.classList.toggle("show", window.scrollY > 500);
}, { passive: true });
toTop.addEventListener("click", () => window.scrollTo({ top: 0 }));
