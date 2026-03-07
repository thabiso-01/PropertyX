let totalInvested = 0;
let profit = 0;
let maintenance = 0;

// Initialize page on load
document.addEventListener('DOMContentLoaded', function() {
  if (!authManager.isLoggedIn()) {
    window.location.href = 'Login.html';
    return;
  }

  const currentUser = authManager.getCurrentUser();
  updateDashboard(currentUser);
});

function invest() {
  const currentUser = authManager.getCurrentUser();
  
  if (!currentUser) {
    alert('Please login first');
    window.location.href = 'Login.html';
    return;
  }

  const amountInput = event.target.previousElementSibling;
  let amount = amountInput.value;

  if (amount === "" || amount <= 0 || amount < 500) {
    alert("Enter a valid amount (minimum R500)");
    return;
  }

  amount = parseInt(amount);

  // Check if user has sufficient balance
  if (currentUser.balance < amount) {
    alert("Insufficient balance. Please add funds first.");
    return;
  }

  // Get property ID from card
  const propertyCard = event.target.closest('.property-card');
  const propertyName = propertyCard.querySelector('h3').innerText;
  
  // Find property ID
  const properties = dbManager.getAllProperties();
  const property = properties.find(p => p.name === propertyName);

  if (!property) {
    alert("Property not found");
    return;
  }

  // Deduct from balance
  const newBalance = currentUser.balance - amount;
  authManager.updateBalance(newBalance);

  // Add investment
  dbManager.addInvestment(currentUser.id, property.id, amount);

  // Update totals
  totalInvested += amount;
  profit += amount * 0.02;
  maintenance += amount * 0.003;

  // Update display
  updateDashboard(authManager.getCurrentUser());

  // Clear input
  amountInput.value = "";

  alert("Investment successful! Amount: R" + amount);
}

function updateDashboard(user) {
  if (!user) return;

  const investments = dbManager.getUserInvestments(user.id);
  const monthlyReturn = dbManager.calculateTotalMonthlyReturn(user.id);

  document.getElementById("totalInvested").innerText = "R" + investments.reduce((sum, inv) => sum + inv.amount, 0).toLocaleString();
  document.getElementById("monthlyProfit").innerText = "R" + monthlyReturn.toLocaleString();
  document.getElementById("maintenance").innerText = "R" + (monthlyReturn * 0.15).toLocaleString();
  document.getElementById("netReturn").innerText = "R" + (monthlyReturn * 0.85).toLocaleString();
}
function handleDeposit(event) {
  event.preventDefault();

  const currentUser = authManager.getCurrentUser();
  if (!currentUser) {
    alert('Please login first.');
    window.location.href = 'Login.html';
    return;
  }
  
  const amountInput = document.getElementById('depositAmount');
  let amount = amountInput.value ? parseFloat(amountInput.value) : 0;

  const alertDiv = document.getElementById('depositAlert');

  // Validation
  if (isNaN(amount) || amount < 100) {
    showDepositAlert("Enter a valid amount (minimum R100)", 'error');
    return;
  }

  if (amount > 1000000) {
    showDepositAlert("Maximum deposit amount is R1,000,000", 'error');
    return;
  }

  // Update user balance
  const newBalance = currentUser.balance + amount;
  if (authManager.updateBalance(newBalance)) {
    updateUserBalance(); // Update header balance
    amountInput.value = '';
    showDepositAlert("✓ Deposit successful! R" + amount.toLocaleString() + " added to your account.", 'success');

    // Reset after 3 seconds
    setTimeout(() => { 
      alertDiv.style.display = 'none'; 
    }, 3500);
  } else {
    showDepositAlert("Deposit failed. Please try again.", 'error');
  }
}

function showDepositAlert(message, type) {
  const alertDiv = document.getElementById('depositAlert');
  alertDiv.textContent = message;
  alertDiv.className = 'alert ' + type;
  alertDiv.style.display = 'block';
}