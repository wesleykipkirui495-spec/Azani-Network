const prices = {
  "10 Mbps": "KSh 1,000",
  "15 Mbps": "KSh 1,999",
  "30 Mbps": "KSh 2,999",
  "50 Mbps": "KSh 4,500",
  "100 Mbps": "KSh 7,500"
};

const payLinks = {
  "10 Mbps": "",
  "15 Mbps": "",
  "30 Mbps": "",
  "50 Mbps": "",
  "100 Mbps": ""
};

let applicants = [];
let payments = [];

try {
  applicants = JSON.parse(localStorage.getItem("applicants")) || [];
  payments = JSON.parse(localStorage.getItem("payments")) || [];
} catch (e) {}

const get = id => document.getElementById(id);
const clean = text => text.replace(/\s/g, "");

// Populate package dropdown
Object.keys(prices).forEach(name => {
  get("paypackage").add(new Option(`${name} - ${prices[name]}`, name));
});

// --- View Switching ---
function showScreen(screen) {
  get("login").hidden = screen !== "login";
  get("application").hidden = screen !== "signup";
  get("customer-portal").hidden = screen !== "portal";
  get("customer-nav").hidden = screen !== "portal";
  get("logout").hidden = screen !== "portal";
}

// --- Customer Login ---
get("enter").addEventListener("click", () => {
  const phone = clean(get("secret").value);
  const password = get("loginpass").value;
  const person = applicants.find(a => clean(a[1]) === phone && a[6] === password);

  if (!person) {
    get("error").textContent = "Wrong phone number or password.";
    return;
  }

  get("error").textContent = "";
  get("loginpass").value = "";
  get("details").textContent = `Name: ${person[0]} | Package: ${person[3] || "Not chosen"} | Status: ${person[5] || "Pending approval"}`;
  
  // Auto-fill billing form with logged-in user's details
  get("payname").value = person[0];
  get("payphone").value = person[1];

  showScreen("portal");
});

// --- Customer Sign Up ---
get("signup").addEventListener("click", () => {
  get("error").textContent = "";
  showScreen("signup");
});

get("back").addEventListener("click", () => showScreen("login"));

get("apply").addEventListener("submit", event => {
  event.preventDefault();
  const phone = clean(get("phone").value);
  const password = get("newpass").value;

  if (password.length < 6 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    get("signerror").textContent = "Password needs at least 6 characters, with letters and numbers.";
    return;
  }
  if (password !== get("confirmpass").value) {
    get("signerror").textContent = "The two passwords do not match.";
    return;
  }
  if (applicants.some(a => clean(a[1]) === phone)) {
    get("signerror").textContent = "That number has already signed up.";
    return;
  }

  applicants.push([get("name").value, phone, get("location").value, "", "", "", password]);
  try { localStorage.setItem("applicants", JSON.stringify(applicants)); } catch (e) {}

  get("signerror").textContent = "";
  event.target.reset();
  get("error").textContent = "Account created. Log in with your phone number and password.";
  showScreen("login");
});

// --- Subscribe & Pay ---
get("subscribe").addEventListener("submit", event => {
  event.preventDefault();
  const plan = get("paypackage").value;
  const method = get("method").value;

  payments.push([get("payname").value, get("payphone").value, plan, method, "Not paid"]);
  try { localStorage.setItem("payments", JSON.stringify(payments)); } catch (e) {}

  const link = get("paylink");
  const online = method !== "Cash at office" && payLinks[plan];
  link.hidden = !online;
  if (online) link.href = payLinks[plan];

  get("paymessage").textContent =
    method === "Cash at office" ? `Request saved. Pay ${prices[plan]} at our office.`
    : online ? `Request saved. Choose ${method} on the payment page.`
    : "Request saved. Online payment is not set up yet, so no money has been taken.";
});

// --- Log Out ---
get("logout").addEventListener("click", () => {
  ["secret", "loginpass"].forEach(id => { get(id).value = ""; });
  get("paymessage").textContent = "";
  get("paylink").hidden = true;
  showScreen("login");
});
