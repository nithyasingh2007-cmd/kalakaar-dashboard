const body = document.body;
const loader = document.getElementById("loader");
const navToggle = document.getElementById("navToggle");
const navMenu = document.getElementById("navMenu");
const sidebar = document.getElementById("sidebar");
const sidebarToggle = document.getElementById("sidebarToggle");
const profileBtn = document.getElementById("profileBtn");
const profileMenu = document.getElementById("profileMenu");
const notificationBtn = document.getElementById("notificationBtn");
const notificationPanel = document.getElementById("notificationPanel");
const themeToggle = document.getElementById("themeToggle");
const globalSearch = document.getElementById("globalSearch");
const chartMode = document.getElementById("chartMode");
const chartCanvas = document.getElementById("analyticsChart");

window.addEventListener("load", () => {
  setTimeout(() => loader.classList.add("hide"), 350);
  drawChart("visits");
  runCounters();
});

navToggle.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".nav-menu a").forEach((link) => {
  link.addEventListener("click", () => {
    navMenu.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  });
});

sidebarToggle.addEventListener("click", () => {
  sidebar.classList.toggle("collapsed");
  sidebar.closest(".dashboard-shell").classList.toggle("sidebar-collapsed");
});

profileBtn.addEventListener("click", (event) => {
  event.stopPropagation();
  profileMenu.classList.toggle("open");
  notificationPanel.classList.remove("open");
  profileBtn.setAttribute("aria-expanded", String(profileMenu.classList.contains("open")));
});

notificationBtn.addEventListener("click", (event) => {
  event.stopPropagation();
  notificationPanel.classList.toggle("open");
  profileMenu.classList.remove("open");
});

document.addEventListener("click", () => {
  profileMenu.classList.remove("open");
  notificationPanel.classList.remove("open");
  profileBtn.setAttribute("aria-expanded", "false");
});

themeToggle.addEventListener("click", () => {
  body.classList.toggle("dark");
  drawChart(chartMode.value);
});

const chartData = {
  visits: [28, 36, 42, 58, 66, 79, 88, 104, 116, 128, 142, 156],
  sales: [12, 16, 19, 26, 31, 38, 46, 52, 60, 69, 73, 84]
};

const labels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function drawChart(mode) {
  if (!chartCanvas) return;

  const ctx = chartCanvas.getContext("2d");
  const width = chartCanvas.width;
  const height = chartCanvas.height;
  const data = chartData[mode];
  const max = Math.max(...data) * 1.15;
  const pad = 48;
  const usableWidth = width - pad * 2;
  const usableHeight = height - pad * 2;
  const styles = getComputedStyle(body);
  const textColor = styles.getPropertyValue("--muted").trim();
  const gridColor = styles.getPropertyValue("--line").trim();
  const primary = styles.getPropertyValue("--primary").trim();
  const coral = styles.getPropertyValue("--coral").trim();

  ctx.clearRect(0, 0, width, height);
  ctx.lineWidth = 1;
  ctx.strokeStyle = gridColor;
  ctx.fillStyle = textColor;
  ctx.font = "600 18px Inter, sans-serif";

  for (let i = 0; i <= 4; i += 1) {
    const y = pad + (usableHeight / 4) * i;
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(width - pad, y);
    ctx.stroke();
  }

  const points = data.map((value, index) => {
    const x = pad + (usableWidth / (data.length - 1)) * index;
    const y = height - pad - (value / max) * usableHeight;
    return { x, y, value };
  });

  const gradient = ctx.createLinearGradient(0, pad, 0, height - pad);
  gradient.addColorStop(0, "rgba(15, 118, 110, 0.28)");
  gradient.addColorStop(1, "rgba(15, 118, 110, 0)");

  ctx.beginPath();
  points.forEach((point, index) => {
    if (index === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  });
  ctx.lineTo(width - pad, height - pad);
  ctx.lineTo(pad, height - pad);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();

  ctx.beginPath();
  points.forEach((point, index) => {
    if (index === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  });
  ctx.strokeStyle = primary;
  ctx.lineWidth = 5;
  ctx.stroke();

  points.forEach((point, index) => {
    ctx.beginPath();
    ctx.arc(point.x, point.y, 7, 0, Math.PI * 2);
    ctx.fillStyle = index === points.length - 1 ? coral : primary;
    ctx.fill();

    ctx.fillStyle = textColor;
    ctx.font = "700 15px Inter, sans-serif";
    ctx.fillText(labels[index], point.x - 13, height - 16);
  });
}

chartMode.addEventListener("change", (event) => {
  drawChart(event.target.value);
});

window.addEventListener("resize", () => {
  drawChart(chartMode.value);
});

function runCounters() {
  document.querySelectorAll(".counter").forEach((counter) => {
    const target = Number(counter.dataset.target);
    const duration = 1200;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counter.textContent = Math.floor(target * eased).toLocaleString("en-IN");
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  });
}

const filterButtons = document.querySelectorAll(".filter-btn");
const artCards = document.querySelectorAll(".art-card");
let activeFilter = "all";

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    activeFilter = button.dataset.filter;
    filterArtworks();
  });
});

globalSearch.addEventListener("input", filterArtworks);

function filterArtworks() {
  const term = globalSearch.value.trim().toLowerCase();

  artCards.forEach((card) => {
    const matchesFilter = activeFilter === "all" || card.dataset.category === activeFilter;
    const matchesSearch = !term || card.dataset.search.includes(term);
    card.classList.toggle("hidden", !(matchesFilter && matchesSearch));
  });
}

document.querySelectorAll("form").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let valid = true;

    form.querySelectorAll("label").forEach((label) => {
      const field = label.querySelector("input, textarea");
      const message = label.querySelector("small");
      if (!field) return;

      label.classList.remove("error");
      message.textContent = "";

      if (!field.validity.valid) {
        valid = false;
        label.classList.add("error");
        message.textContent = getErrorMessage(field);
      }
    });

    const success = form.querySelector(".form-success");
    success.textContent = valid ? "Submitted successfully." : "";
    if (valid) form.reset();
  });
});

function getErrorMessage(field) {
  if (field.validity.valueMissing) return "This field is required.";
  if (field.validity.typeMismatch) return "Please enter a valid email address.";
  if (field.validity.tooShort) return `Please enter at least ${field.minLength} characters.`;
  return "Please check this field.";
}
