const prices = {
  "10 Mbps": "KSh 1,000",
  "15 Mbps": "KSh 1,999",
  "30 Mbps": "KSh 2,999",
  "50 Mbps": "KSh 4,500",
  "100 Mbps": "KSh 7,500"
};

let applicants = [];
let payments = [];

try {
  applicants = JSON.parse(localStorage.getItem("applicants")) || [];
  payments = JSON.parse(localStorage.getItem("payments")) || [];
} catch (e) {}

function saveApplicants() {
  try { localStorage.setItem("applicants", JSON.stringify(applicants)); } catch (e) {}
}

function savePayments() {
  try { localStorage.setItem("payments", JSON.stringify(payments)); } catch (e) {}
}

// --- Admin Authentication ---
const loginSection = document.getElementById("adminlogin");
const adminPanel = document.getElementById("admin-panel");
const adminNav = document.getElementById("admin-nav");
const logoutBtn = document.getElementById("admin-logout");

document.getElementById("adminenter").addEventListener("click", () => {
  const pass = document.getElementById("adminpass").value;
  if (pass === "demo123") {
    document.getElementById("adminerror").textContent = "";
    document.getElementById("adminpass").value = "";
    loginSection.hidden = true;
    adminPanel.hidden = false;
    adminNav.hidden = false;
    logoutBtn.hidden = false;
    renderApplicants();
    renderPayments();
  } else {
    document.getElementById("adminerror").textContent = "Wrong admin password.";
  }
});

logoutBtn.addEventListener("click", () => {
  loginSection.hidden = false;
  adminPanel.hidden = true;
  adminNav.hidden = true;
  logoutBtn.hidden = true;
});

// --- Dashboard Counts & Search ---
const subscriberRows = Array.from(document.querySelectorAll("#household tr, #institutional tr"))
  .filter(r => r.querySelector("td"));

document.getElementById("counts").textContent = ["Active", "Pending", "Inactive"].map(status => {
  const total = subscriberRows.filter(r => r.cells[3].textContent === status).length;
  return `${status}: ${total}`;
}).join(" | ");

function filterRows() {
  const words = document.getElementById("search").value.toLowerCase();
  const status = document.getElementById("filter").value;
  subscriberRows.forEach(r => {
    const text = (r.cells[0].textContent + " " + r.cells[1].textContent).toLowerCase();
    r.hidden = !text.includes(words) || (status !== "" && r.cells[3].textContent !== status);
  });
}

document.getElementById("search").addEventListener("input", filterRows);
document.getElementById("filter").addEventListener("change", filterRows);

// --- Manage Applicants ---
function addChoice(row, applicant, position, options) {
  const select = document.createElement("select");
  options.forEach(text => select.add(new Option(text)));
  select.value = applicant[position] || options[0];
  select.addEventListener("change", () => {
    applicant[position] = select.value;
    saveApplicants();
  });
  row.insertCell().appendChild(select);
}

function renderApplicants() {
  const list = document.getElementById("list");
  list.innerHTML = "";
  applicants.forEach(a => {
    const row = list.insertRow();
    a.slice(0, 3).forEach(value => { row.insertCell().textContent = value; });
    addChoice(row, a, 3, ["Not chosen", ...Object.keys(prices)]);
    
    const priceCell = row.insertCell();
    priceCell.textContent = prices[a[3]] || "";
    row.cells[3].firstChild.addEventListener("change", () => {
      priceCell.textContent = prices[a[3]] || "";
    });

    addChoice(row, a, 4, ["Not paid", "Paid"]);
    addChoice(row, a, 5, ["Pending approval", "Approved"]);
  });
}

// --- Manage Payment Requests ---
function renderPayments() {
  const list = document.getElementById("payments");
  list.innerHTML = "";
  payments.forEach(p => {
    const row = list.insertRow();
    p.slice(0, 4).forEach(value => { row.insertCell().textContent = value; });
    
    const status = document.createElement("select");
    status.add(new Option("Not paid"));
    status.add(new Option("Paid"));
    status.value = p[4];
    status.addEventListener("change", () => {
      p[4] = status.value;
      savePayments();
    });
    row.insertCell().appendChild(status);
  });
}
