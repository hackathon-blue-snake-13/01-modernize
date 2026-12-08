# Student Account Management System - Node.js Application

## Overview

This is a Node.js migration of the legacy COBOL-based Student Account Management System. The application preserves all original business logic, data integrity, and menu-driven interface while modernizing the codebase for maintainability and future development.

## Architecture

The application mirrors the original COBOL architecture with three main components:

### 1. DataStore (equivalent to data.cob - DataProgram)
- Manages account balance persistence
- Provides READ and WRITE operations
- Initial balance: $1,000.00
- Maintains 2 decimal place precision

**Key Methods:**
- `readBalance()` - Retrieves current balance
- `writeBalance(amount)` - Updates balance with new value
- `getFormattedBalance()` - Returns balance as formatted string

### 2. Operations (equivalent to operations.cob - Operations program)
- Implements core business logic for account operations
- Handles user prompts and validations
- Enforces critical business rules

**Key Methods:**
- `viewBalance()` - Display current account balance (TOTAL operation)
- `creditAccount()` - Deposit funds (CREDIT operation)
- `debitAccount()` - Withdraw funds with validation (DEBIT operation)
- `validateAmount()` - Input validation

### 3. AccountManagementSystem (equivalent to main.cob - MainProgram)
- Menu-driven interface
- Application flow control
- Routes user choices to appropriate operations

**Key Methods:**
- `run()` - Main application loop
- `displayMenu()` - Show menu options
- `processMenuChoice()` - Route to operation

## Installation

### Prerequisites
- Node.js >= 14.0.0
- npm >= 6.0.0

### Setup

```bash
cd src/accounting
npm install
```

## Running the Application

### From the accounting directory

```bash
npm start
# or
node index.js
```

### From the root directory

```bash
node src/accounting/index.js
```

### Using VS Code Debugger

1. Press `F5` or go to Run → Start Debugging
2. Select "Student Account Management System"
3. The app will start with debugging enabled

## Usage

The application presents a menu-driven interface:

```
--------------------------------
Account Management System
1. View Balance
2. Credit Account
3. Debit Account
4. Exit
--------------------------------
Enter your choice (1-4):
```

### Option 1: View Balance
- Displays current account balance
- Read-only operation
- No side effects

### Option 2: Credit Account (Deposit)
- Prompts for amount to credit
- Adds amount to current balance
- Maintains 2 decimal place precision
- Displays new balance

### Option 3: Debit Account (Withdrawal)
- Prompts for amount to debit
- **Validates** that account has sufficient funds (CRITICAL BUSINESS RULE)
- If sufficient: Subtracts amount and displays new balance
- If insufficient: Displays error message; balance unchanged

### Option 4: Exit
- Terminates application gracefully
- Displays goodbye message

## Business Logic Preservation

### Original COBOL Data Flow
The Node.js implementation preserves the data flow from the original COBOL application:

```
User Input
   ↓
AccountManagementSystem (menu)
   ↓
Operations (business logic)
   ↓
DataStore (persistence)
   ↓
Display Result
```

### Critical Business Rules Implemented

1. **Insufficient Funds Prevention**
   - Debit operations are rejected if amount exceeds balance
   - Balance cannot go negative
   - Failed operations do not modify state

2. **Decimal Precision**
   - All amounts maintain exactly 2 decimal places
   - Calculations accurate to nearest cent
   - No rounding errors accumulate

3. **Data Integrity**
   - Balance updates are atomic
   - Failed operations do not corrupt data
   - State is consistent across operations

## Development

### Project Structure

```
src/accounting/
├── index.js              # Main application file
├── package.json          # Dependencies and scripts
└── node_modules/         # Installed dependencies
```

### Available npm Scripts

```bash
npm start          # Run the application
npm run dev        # Run in development mode
npm test           # Run test suite
npm run test:watch # Run tests in watch mode
npm run test:coverage # Generate coverage report
```

### VS Code Launch Configurations

Three debug configurations are available:

1. **Student Account Management System** - Run the app with debugger
2. **Run Tests** - Run test suite in watch mode
3. **Debug Tests** - Debug tests with breakpoints
4. **Debug App & Tests** - Compound configuration to run both simultaneously

Press `F5` to start debugging.

## Testing

The application is designed to work with the comprehensive test plan in `docs/TESTPLAN.md`.

Test coverage includes:
- Menu navigation and input validation
- Balance inquiry operations
- Credit and debit operations
- Insufficient funds validation
- Decimal precision and accuracy
- Data persistence and consistency
- Error recovery and resilience

For automated testing in Node.js, refer to the test automation strategy in `docs/TESTPLAN.md`.

## Deployment

### Standalone Execution

```bash
cd src/accounting
npm install --production  # Install only production dependencies
node index.js
```

### Docker Support (Future)

A Dockerfile can be created for containerized deployment.

## Migration from COBOL

### Key Differences

| Aspect | COBOL | Node.js |
|--------|-------|---------|
| Input Method | ACCEPT | prompt-sync library |
| Menu Display | DISPLAY | console.log |
| Data Storage | WORKING-STORAGE | JavaScript object properties |
| Program Calls | CALL with USING | Direct method calls |
| Error Handling | Implicit | Explicit validation |
| Decimal Precision | PIC 9(6)V99 | toFixed(2) |

### Preserved from Original

✓ Initial balance: $1,000.00
✓ Menu options: View Balance, Credit, Debit, Exit
✓ Business logic: Insufficient funds validation
✓ Data flow: Main → Operations → DataStore
✓ Decimal precision: 2 decimal places
✓ Error messages: Same wording as COBOL original

## Future Enhancements

Potential modernization improvements:

- Database integration (PostgreSQL, MongoDB)
- RESTful API endpoints
- User authentication and authorization
- Persistent storage across sessions
- Comprehensive logging and monitoring
- Unit and integration test suite
- Containerized deployment (Docker)
- Cloud deployment (AWS, Azure, GCP)

## Documentation

- `docs/README.md` - Original COBOL documentation and architecture
- `docs/TESTPLAN.md` - Comprehensive test plan with 90 test cases
- `README.md` - This file

## Support

For issues or questions about the migration:
1. Review the test plan in `docs/TESTPLAN.md`
2. Check the COBOL documentation in `docs/README.md`
3. Review the data flow diagrams in `docs/README.md`

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2026-12-08 | Initial Node.js migration from COBOL |

## Author

Copilot

## License

MIT

---

**Last Updated:** 2026-12-08
