const API_URL = "https://catatan-uang-ku.vercel.app/";


/*CLASS OOP*/
class Transaction {
  constructor(description, amount, category) {
    this.description = description;
    this.amount = Number(amount);
    this.category = category;
  }

  // method yang akan dioverride di class turunan
  getType() {
    return "transaction";
  }

  getFormattedAmount() {
    return `Rp ${this.amount.toLocaleString("id-ID")}`;
  }
}
// Class turunan dari Transaction: Income (Menunjukkan Inheritance)
class Income extends Transaction {
  getType() {
    return "income";
  }
}
// Class turunan dari Transaction: Expense (Menunjukkan Inheritance)
class Expense extends Transaction {
  getType() {
    return "expense";
  }
}

/* ===== DOM ===== */
const form = document.getElementById("transactionForm");
const descInput = document.getElementById("desc");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const listContainer = document.getElementById("transactionList");
const totalBalanceEl = document.getElementById("totalBalance");

const logoutBtn = document.getElementById("logoutBtn");

logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("loggedUser");
  window.location.href = "login.html";
});

/* ===== LOAD DATA AWAL ===== */
document.addEventListener("DOMContentLoaded", () => {
  loadTransactions();
  loadBalance();
});

/* ===== GET DATA DARI BACKEND ===== */
async function loadTransactions() {
  try {
    const res = await fetch(`${API_URL}/transactions`);
    const data = await res.json();

    listContainer.innerHTML = "";

    data.forEach(t => {
      const item = document.createElement("div");
      item.className = `transaction-item ${t.type}`;
      item.innerHTML = `
        <span>${t.description} (${t.category}) • ${t.date}</span>
        <strong>${t.type === "income" ? "+" : "-"} Rp ${Number(t.amount).toLocaleString("id-ID")}</strong>
      `;
      listContainer.appendChild(item);
    });
  } catch (err) {
    console.error("Gagal memuat transaksi:", err);
  }
}

/* ===== GET TOTAL SALDO ===== */
async function loadBalance() {
  try {
    const res = await fetch(`${API_URL}/balance`);
    const data = await res.json();
    totalBalanceEl.textContent = `Rp ${Number(data.total).toLocaleString("id-ID")}`;
  } catch (err) {
    console.error("Gagal memuat saldo:", err);
  }
}

/* ===== POST DATA KE BACKEND ===== */
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const desc = descInput.value;
  const amount = Number(amountInput.value);
  const category = categoryInput.value;

  // 🧠 INHERITANCE HERE!
  let transaction;
  if (typeInput.value === "income") {
    transaction = new Income(desc, amount, category);
  } else {
    transaction = new Expense(desc, amount, category);
  }

  const payload = {
    description: transaction.description,
    amount: transaction.amount,
    type: transaction.getType(),
    category: transaction.category,
  };

  try {
    await fetch(`${API_URL}/transactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    form.reset();
    loadTransactions();
    loadBalance();

  } catch (err) {
    console.error("Gagal menambah transaksi:", err);
  }
});

