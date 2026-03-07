// Authentication Module for PropertyInvest
class AuthManager {
  constructor() {
    this.currentUser = this.loadCurrentUser();
  }

  // Register new user
  registerUser(email, password, fullName) {
    // Check if user already exists
    const existingUser = this.getUserByEmail(email);
    if (existingUser) {
      return { success: false, message: 'Email already registered' };
    }

    // Create new user object
    const newUser = {
      id: Date.now().toString(),
      email: email,
      password: this.hashPassword(password), // In production, use backend hashing
      fullName: fullName,
      balance: 0,
      totalInvested: 0,
      createdAt: new Date().toISOString(),
      investments: []
    };

    // Get existing users
    let users = JSON.parse(localStorage.getItem('users')) || [];
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    return { success: true, message: 'Account created successfully' };
  }

  // Login user
  loginUser(email, password) {
    const user = this.getUserByEmail(email);
    
    if (!user || user.password !== this.hashPassword(password)) {
      return { success: false, message: 'Invalid email or password' };
    }

    // Save current user session
    localStorage.setItem('currentUser', JSON.stringify(user));
    this.currentUser = user;
    
    return { success: true, message: 'Login successful', user: user };
  }

  // Logout user
  logoutUser() {
    localStorage.removeItem('currentUser');
    this.currentUser = null;
  }

  // Get user by email
  getUserByEmail(email) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    return users.find(user => user.email === email);
  }

  // Load current user from session
  loadCurrentUser() {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
  }

  // Check if user is logged in
  isLoggedIn() {
    return this.currentUser !== null;
  }

  // Get current user
  getCurrentUser() {
    return this.currentUser;
  }

  // Simple hash function (for demo - use proper hashing in production)
  hashPassword(password) {
    return btoa(password); // Base64 encoding for demo purposes
  }

  // Update user balance
  updateBalance(amount) {
    if (!this.currentUser) return false;
    
    let users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(u => u.id === this.currentUser.id);
    
    if (userIndex !== -1) {
      users[userIndex].balance = amount;
      this.currentUser.balance = amount;
      localStorage.setItem('users', JSON.stringify(users));
      localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
      return true;
    }
    return false;
  }

  // Update total invested
  updateTotalInvested(amount) {
    if (!this.currentUser) return false;
    
    let users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(u => u.id === this.currentUser.id);
    
    if (userIndex !== -1) {
      users[userIndex].totalInvested = amount;
      this.currentUser.totalInvested = amount;
      localStorage.setItem('users', JSON.stringify(users));
      localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
      return true;
    }
    return false;
  }
}

// Initialize auth manager
const authManager = new AuthManager();