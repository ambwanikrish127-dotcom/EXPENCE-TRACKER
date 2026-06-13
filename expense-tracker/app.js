// Load transactions from localStorage or start empty
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

// Save to localStorage
function saveToStorage() {
  localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Generate a simple unique ID
function generateId() {
  return Date.now().toString();
}

// Add or Update transaction
function addOrUpdateTransaction() {
  const desc = document.getElementById('desc').value.trim();
  const amount = parseFloat(document.getElementById('amount').value);
  const category = document.getElementById('category').value;
  const type = document.getElementById('type').value;
  const date = document.getElementById('date').value;
  const editId = document.getElementById('edit-id').value;

  // Basic validation
  if (!desc || isNaN(amount) || amount <= 0 || !date) {
    alert('Please fill in all fields with valid values.');
    return;
  }

  if (editId) {
    // Update existing transaction
    transactions = transactions.map(t =>
      t.id === editId ? { id: editId, desc, amount, category, type, date } : t
    );
    cancelEdit();
  } else {
    // Add new transaction
    const newTransaction = { id: generateId(), desc, amount, category, type, date };
    transactions.push(newTransaction);
  }

  saveToStorage();
  clearForm();
  renderList();
  updateSummary();
}

// Clear the form inputs
function clearForm() {
  document.getElementById('desc').value = '';
  document.getElementById('amount').value = '';
  document.getElementById('category').value = 'Food';
  document.getElementById('type').value = 'expense';
  document.getElementById('date').value = '';
  document.getElementById('edit-id').value = '';
}

// Delete a transaction by ID
function deleteTransaction(id) {
  if (confirm('Delete this transaction?')) {
    transactions = transactions.filter(t => t.id !== id);
    saveToStorage();
    renderList();
    updateSummary();
  }
}

// Load transaction into form for editing
function editTransaction(id) {
  const t = transactions.find(t => t.id === id);
  if (!t) return;

  document.getElementById('desc').value = t.desc;
  document.getElementById('amount').value = t.amount;
  document.getElementById('category').value = t.category;
  document.getElementById('type').value = t.type;
  document.getElementById('date').value = t.date;
  document.getElementById('edit-id').value = t.id;

  document.getElementById('form-title').textContent = 'Edit Transaction';
  document.getElementById('add-btn').textContent = 'Update Transaction';
  document.getElementById('cancel-btn').style.display = 'inline-block';

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Cancel edit mode
function cancelEdit() {
  clearForm();
  document.getElementById('form-title').textContent = 'Add Transaction';
  document.getElementById('add-btn').textContent = 'Add Transaction';
  document.getElementById('cancel-btn').style.display = 'none';
}

// Render transaction list (with optional filter)
function renderList() {
  const filterCategory = document.getElementById('filter-category').value;
  const listEl = document.getElementById('transaction-list');

  let filtered = transactions;
  if (filterCategory !== 'All') {
    filtered = transactions.filter(t => t.category === filterCategory);
  }

  // Sort by date descending
  filtered = filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

  if (filtered.length === 0) {
    listEl.innerHTML = '<p class="empty-msg">No transactions found. Add one above!</p>';
    return;
  }

  listEl.innerHTML = filtered.map(t => `
    <div class="transaction-item ${t.type}">
      <div class="transaction-left">
        <div class="desc">${t.desc} <span style="font-size:0.8rem; color:#718096;">[${t.category}]</span></div>
        <div class="meta">${formatDate(t.date)}</div>
      </div>
      <div class="transaction-right">
        <span class="amount-display ${t.type}">
          ${t.type === 'expense' ? '-' : '+'}₹${t.amount.toFixed(2)}
        </span>
        <button class="btn-edit" onclick="editTransaction('${t.id}')">Edit</button>
        <button class="btn-delete" onclick="deleteTransaction('${t.id}')">Delete</button>
      </div>
    </div>
  `).join('');
}

// Update summary totals — calls the React component via a bridge function
// window.renderSummary is defined in summary.jsx once the component mounts
function updateSummary() {
  const income = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const expense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = income - expense;

  // Pass new values into the React component
  if (typeof window.renderSummary === 'function') {
    window.renderSummary({ income, expense, balance });
  }
}

// Format date for display
function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Set today's date as default
function setDefaultDate() {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('date').value = today;
}

// Initialize — wait a tick so React component mounts first (summary.jsx sets window.renderSummary)
window.addEventListener('load', () => {
  setDefaultDate();
  renderList();
  updateSummary();
});
