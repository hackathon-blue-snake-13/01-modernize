#!/usr/bin/env node

/**
 * Student Account Management System - Node.js Application
 * 
 * This application is a Node.js migration of the legacy COBOL-based
 * Student Account Management System. It preserves the original business logic,
 * data integrity, and menu-driven interface.
 * 
 * Architecture Overview (from COBOL data flow):
 * - Main: Menu-driven interface (equivalent to main.cob)
 * - Operations: Business logic layer (equivalent to operations.cob)
 * - DataStore: Data persistence layer (equivalent to data.cob)
 * 
 * @author Copilot
 * @version 1.0.0
 */

const prompt = require('prompt-sync')({ sigint: true });

/**
 * DataStore Module
 * Equivalent to DataProgram (data.cob)
 * Manages account balance persistence and read/write operations
 */
class DataStore {
  constructor() {
    // Initial balance: $1,000.00 (from COBOL STORAGE-BALANCE)
    this.storageBalance = 1000.00;
  }

  /**
   * Read the current account balance
   * Equivalent to 'READ' operation in COBOL
   * @returns {number} Current balance with 2 decimal places
   */
  readBalance() {
    return parseFloat(this.storageBalance.toFixed(2));
  }

  /**
   * Write a new balance to storage
   * Equivalent to 'WRITE' operation in COBOL
   * @param {number} newBalance - New balance value to persist
   * @returns {number} The written balance
   */
  writeBalance(newBalance) {
    this.storageBalance = parseFloat(newBalance.toFixed(2));
    return this.storageBalance;
  }

  /**
   * Get current balance with safe formatting
   * Ensures 2 decimal place precision
   * @returns {string} Formatted balance string
   */
  getFormattedBalance() {
    return this.storageBalance.toFixed(2);
  }
}

/**
 * Operations Module
 * Equivalent to Operations (operations.cob)
 * Implements core business logic for account operations
 */
class Operations {
  constructor(dataStore) {
    this.dataStore = dataStore;
  }

  /**
   * View Total Balance Operation
   * Equivalent to 'TOTAL' operation in COBOL (operations.cob line ~18)
   * - Calls DataProgram to READ balance
   * - Displays balance to user
   */
  viewBalance() {
    const balance = this.dataStore.readBalance();
    console.log(`Current balance: ${balance.toFixed(2)}`);
    return balance;
  }

  /**
   * Credit Account Operation (Deposit)
   * Equivalent to 'CREDIT' operation in COBOL (operations.cob line ~21)
   * Business Logic:
   * 1. Prompt user for credit amount
   * 2. Read current balance from DataStore
   * 3. Add credit amount to balance
   * 4. Write updated balance back to DataStore
   * 5. Display confirmation with new balance
   * 
   * @throws {Error} If amount is invalid
   */
  creditAccount() {
    // Step 1: Prompt user for amount
    const amountStr = prompt('Enter credit amount: ');
    
    // Validate input
    const amount = this.validateAmount(amountStr);
    if (amount === null) {
      return;
    }

    // Step 2: Read current balance
    let currentBalance = this.dataStore.readBalance();

    // Step 3: Calculate new balance (ADD amount to balance)
    const newBalance = currentBalance + amount;

    // Step 4: Write updated balance to DataStore
    this.dataStore.writeBalance(newBalance);

    // Step 5: Display confirmation
    console.log(`Amount credited. New balance: ${newBalance.toFixed(2)}`);
  }

  /**
   * Debit Account Operation (Withdrawal)
   * Equivalent to 'DEBIT' operation in COBOL (operations.cob line ~27)
   * Business Logic:
   * 1. Prompt user for debit amount
   * 2. Read current balance from DataStore
   * 3. VALIDATE: Check if balance >= debit amount (CRITICAL BUSINESS RULE)
   * 4. If sufficient:
   *    - Subtract amount from balance
   *    - Write updated balance back to DataStore
   *    - Display confirmation with new balance
   * 5. If insufficient:
   *    - Display error message
   *    - Do NOT modify balance (maintain data integrity)
   * 
   * @throws {Error} If amount is invalid
   */
  debitAccount() {
    // Step 1: Prompt user for amount
    const amountStr = prompt('Enter debit amount: ');
    
    // Validate input
    const amount = this.validateAmount(amountStr);
    if (amount === null) {
      return;
    }

    // Step 2: Read current balance
    const currentBalance = this.dataStore.readBalance();

    // Step 3: VALIDATE - Insufficient Funds Check (CRITICAL BUSINESS RULE)
    // This prevents the account balance from going negative
    if (currentBalance < amount) {
      console.log('Insufficient funds for this debit.');
      // Balance is NOT modified - critical for data integrity
      return;
    }

    // Step 4a: Sufficient funds - proceed with debit
    // Calculate new balance (SUBTRACT amount from balance)
    const newBalance = currentBalance - amount;

    // Write updated balance to DataStore
    this.dataStore.writeBalance(newBalance);

    // Display confirmation
    console.log(`Amount debited. New balance: ${newBalance.toFixed(2)}`);
  }

  /**
   * Validate amount input
   * Ensures amount is a valid positive number with max 2 decimal places
   * 
   * @param {string} amountStr - User input string
   * @returns {number|null} Parsed amount or null if invalid
   */
  validateAmount(amountStr) {
    const amount = parseFloat(amountStr);

    if (isNaN(amount) || amount < 0) {
      console.log('Invalid amount. Please enter a valid positive number.');
      return null;
    }

    return parseFloat(amount.toFixed(2));
  }
}

/**
 * Main Application Controller
 * Equivalent to MainProgram (main.cob)
 * Implements menu-driven interface and program flow control
 */
class AccountManagementSystem {
  constructor() {
    this.dataStore = new DataStore();
    this.operations = new Operations(this.dataStore);
    this.continueFlag = true;
  }

  /**
   * Display the main menu
   * Equivalent to menu display in main.cob (lines 11-18)
   */
  displayMenu() {
    console.log('--------------------------------');
    console.log('Account Management System');
    console.log('1. View Balance');
    console.log('2. Credit Account');
    console.log('3. Debit Account');
    console.log('4. Exit');
    console.log('--------------------------------');
  }

  /**
   * Run the main application loop
   * Equivalent to MAIN-LOGIC in main.cob (line 20-40)
   * Implements: PERFORM UNTIL CONTINUE-FLAG = 'NO'
   */
  run() {
    console.log('\n=== Student Account Management System ===\n');
    
    while (this.continueFlag) {
      this.displayMenu();
      
      const choice = prompt('Enter your choice (1-4): ');
      
      // Process user choice using EVALUATE equivalent
      this.processMenuChoice(choice);
      
      if (this.continueFlag) {
        console.log(); // Blank line for readability
      }
    }

    console.log('Exiting the program. Goodbye!');
  }

  /**
   * Process menu choice
   * Equivalent to EVALUATE USER-CHOICE in main.cob (lines 24-32)
   * Routes to appropriate operation or exits
   * 
   * @param {string} choice - User menu selection
   */
  processMenuChoice(choice) {
    switch (choice) {
      // WHEN 1: View Balance (CALL 'Operations' USING 'TOTAL')
      case '1':
        this.operations.viewBalance();
        break;

      // WHEN 2: Credit Account (CALL 'Operations' USING 'CREDIT')
      case '2':
        this.operations.creditAccount();
        break;

      // WHEN 3: Debit Account (CALL 'Operations' USING 'DEBIT')
      case '3':
        this.operations.debitAccount();
        break;

      // WHEN 4: Exit (MOVE 'NO' TO CONTINUE-FLAG)
      case '4':
        this.continueFlag = false;
        break;

      // WHEN OTHER: Invalid choice
      default:
        console.log('Invalid choice, please select 1-4.');
        break;
    }
  }
}

/**
 * Application Entry Point
 * Instantiate and run the Account Management System
 */
if (require.main === module) {
  const app = new AccountManagementSystem();
  app.run();
}

module.exports = { AccountManagementSystem, Operations, DataStore };
