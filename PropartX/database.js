// Database Module for PropertyInvest
class DatabaseManager {
  constructor() {
    this.initializeDatabase();
  }

  initializeDatabase() {
    // Initialize users if not exists
    if (!localStorage.getItem('users')) {
      localStorage.setItem('users', JSON.stringify([]));
    }

    // Initialize properties if not exists
    if (!localStorage.getItem('properties')) {
      this.initializeProperties();
    }
  }

  initializeProperties() {
    const properties = [
      {
        id: 1,
        name: '2 Bedroom Apartment – Johannesburg',
        value: 1200000,
        invested: 720000,
        monthlyProfit: 12000,
        maintenance: 2000,
        image: 'images/p2.png'
      },
      {
        id: 2,
        name: 'TUT RES – Polokwane',
        value: 12800000,
        invested: 10100000,
        monthlyProfit: 560000,
        maintenance: 105500,
        image: 'images/p1.png'
      }
    ];
    localStorage.setItem('properties', JSON.stringify(properties));
  }

  // Get all properties
  getAllProperties() {
    return JSON.parse(localStorage.getItem('properties')) || [];
  }

  // Get property by ID
  getPropertyById(id) {
    const properties = this.getAllProperties();
    return properties.find(p => p.id === id);
  }

  // Add investment to user
  addInvestment(userId, propertyId, amount) {
    let users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(u => u.id === userId);

    if (userIndex !== -1) {
      const investment = {
        id: Date.now().toString(),
        propertyId: propertyId,
        amount: amount,
        dateInvested: new Date().toISOString(),
        monthlyReturn: (amount * 0.02),
        share: (amount / this.getPropertyById(propertyId).value * 100).toFixed(2)
      };

      users[userIndex].investments.push(investment);
      localStorage.setItem('users', JSON.stringify(users));
      return investment;
    }
    return null;
  }

  // Get user investments
  getUserInvestments(userId) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.id === userId);
    return user ? user.investments : [];
  }

  // Calculate total monthly return
  calculateTotalMonthlyReturn(userId) {
    const investments = this.getUserInvestments(userId);
    return investments.reduce((total, inv) => total + inv.monthlyReturn, 0);
  }

  // Process withdrawal
  processWithdrawal(userId, investmentId, amount) {
    let users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(u => u.id === userId);

    if (userIndex !== -1) {
      const investmentIndex = users[userIndex].investments.findIndex(inv => inv.id === investmentId);
      
      if (investmentIndex !== -1 && users[userIndex].investments[investmentIndex].amount >= amount) {
        users[userIndex].investments[investmentIndex].amount -= amount;
        users[userIndex].balance += amount;
        localStorage.setItem('users', JSON.stringify(users));
        return { success: true, message: 'Withdrawal processed successfully' };
      }
    }
    return { success: false, message: 'Insufficient balance or invalid investment' };
  }
}

// Initialize database manager
const dbManager = new DatabaseManager();