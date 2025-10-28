const form = document.getElementById('entry-form');
const descInput = document.getElementById('desc');
const amountInput = document.getElementById('amount');
const addBtn = document.getElementById('add-btn');
const resetBtn = document.getElementById('reset-btn');
const listContainer = document.getElementById('entries-list');
const emptyMsg = document.getElementById('empty-msg');
const totalIncomeEl = document.getElementById('total-income');
const totalExpenseEl = document.getElementById('total-expense');
const netBalanceEl = document.getElementById('net-balance');

let entries = [];
let editingId = null;
const STORAGE_KEY = 'income_expense_data_v3';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// ====== Load Data ======
async function loadData() {
  await delay(300); // simulate async delay
  const data = localStorage.getItem(STORAGE_KEY);
  entries = data ? JSON.parse(data) : [];
  renderEntries();
}

// ====== Save Data ======
async function saveData() {
  await delay(200);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

// ====== Render Entries ======
const renderEntries = () => {
  const filter = document.querySelector('input[name="filter"]:checked').value;

  const filtered = entries.filter(e => filter === 'all' ? true : e.type === filter);

  listContainer.innerHTML = '';
  if (filtered.length === 0) {
    emptyMsg.style.display = 'block';
  } else {
    emptyMsg.style.display = 'none';
  }

  filtered.forEach(({ id, desc, amount, type }) => {
    const entryDiv = document.createElement('div');
    entryDiv.className = `entry ${type}`;
    entryDiv.innerHTML = `
      <div>
        <strong>${desc}</strong><br>
        <small>${type} • ₹${amount.toFixed(2)}</small>
      </div>
      <div class="entry-actions">
        <button onclick="editEntry('${id}')">✏️</button>
        <button onclick="deleteEntry('${id}')">🗑️</button>
      </div>
    `;
    listContainer.appendChild(entryDiv);
  });

  // Totals
  const totalIncome = entries.filter(e => e.type === 'income').reduce((sum, e) => sum + e.amount, 0);
  const totalExpense = entries.filter(e => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);
  const net = totalIncome - totalExpense;

  totalIncomeEl.textContent = `₹${totalIncome.toFixed(2)}`;
  totalExpenseEl.textContent = `₹${totalExpense.toFixed(2)}`;
  netBalanceEl.textContent = `₹${net.toFixed(2)}`;
  netBalanceEl.style.color = net < 0 ? '#e63946' : '#2e8b57';
};

// ====== Handle Form Submit (Create / Update) ======
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const desc = descInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const type = document.querySelector('input[name="type"]:checked').value;

  if (!desc || isNaN(amount)) {
    alert('Please enter valid description and amount.');
    return;
  }

  if (editingId) {
    const index = entries.findIndex(e => e.id === editingId);
    if (index !== -1) {
      entries[index] = { id: editingId, desc, amount, type };
      editingId = null;
      addBtn.textContent = 'Add';
    }
  } else {
    const newEntry = { id: Date.now().toString(), desc, amount, type };
    entries.push(newEntry);
  }

  await saveData();
  renderEntries();
  form.reset();
});

// ====== Edit Entry ======
function editEntry(id) {
  return new Promise((resolve) => {
    const entry = entries.find(e => e.id === id);
    if (entry) {
      descInput.value = entry.desc;
      amountInput.value = entry.amount;
      document.querySelector(`input[name='type'][value='${entry.type}']`).checked = true;
      editingId = id;
      addBtn.textContent = 'Update';
    }
    resolve();
  });
}

// ====== Delete Entry ======
async function deleteEntry(id) {
  const confirmed = confirm('Are you sure you want to delete this entry?');
  if (!confirmed) return;

  await delay(100);
  entries = entries.filter(e => e.id !== id);
  await saveData();
  renderEntries();
}

// ====== Reset Form ======
resetBtn.addEventListener('click', () => form.reset());

// ====== Filter Change ======
document.querySelectorAll('input[name="filter"]').forEach(radio => {
  radio.addEventListener('change', () => renderEntries());
});

// ====== Initialize ======
(async function init() {
  console.log("Initializing Income Expense App...");
  await loadData();
  console.log("Data loaded successfully!");
})();
