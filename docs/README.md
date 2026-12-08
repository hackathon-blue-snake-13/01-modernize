# Student Account Management System - COBOL Documentation

## Overview

This documentation covers the legacy COBOL-based Student Account Management System. The system provides core functionality for managing student financial accounts, including balance inquiries, credit operations, and debit operations.

## Repository Structure

```
src/cobol/
├── main.cob          # Main entry point and user interface
├── data.cob          # Data persistence and storage layer
└── operations.cob    # Business logic for account operations
```

---

## COBOL File Documentation

### 1. main.cob - Main Program

**Program ID:** `MainProgram`

**Purpose:**
The main entry point for the Account Management System. This program presents a menu-driven interface that allows users to interact with student accounts through a command-line interface.

**Key Functions:**
- **Menu Display** - Displays a navigation menu with four options (1-4)
- **User Input Handling** - Accepts and validates user choices
- **Program Flow Control** - Routes to appropriate operations based on user selection
- **Program Lifecycle** - Manages the continuous loop until user exits

**Menu Options:**
1. **View Balance** - Calls Operations program with 'TOTAL' parameter to display current account balance
2. **Credit Account** - Calls Operations program with 'CREDIT' parameter to add funds to the account
3. **Debit Account** - Calls Operations program with 'DEBIT' parameter to withdraw funds from the account
4. **Exit** - Terminates the program gracefully

**Data Variables:**
- `USER-CHOICE` - Stores the menu selection (numeric 0-9)
- `CONTINUE-FLAG` - Controls the main loop execution (YES/NO)

**Business Rules:**
- The program operates in a continuous loop until the user selects option 4 (Exit)
- Invalid menu selections display an error message and re-prompt the user
- Menu must be displayed before each user interaction

**Calling Conventions:**
- Calls the `Operations` program with operation type as a parameter
- Operation types: 'TOTAL ', 'CREDIT', 'DEBIT '

---

### 2. data.cob - Data Management Program

**Program ID:** `DataProgram`

**Purpose:**
Serves as the persistent data storage and retrieval layer. This program manages the student account balance and handles all read/write operations to the account data store.

**Key Functions:**
- **Balance Read** - Retrieves the current account balance
- **Balance Write** - Updates the account balance with new values
- **Data Persistence** - Maintains account state across operations

**Data Variables:**
- `STORAGE-BALANCE` - The actual account balance stored in working memory (PIC 9(6)V99 = up to 999,999.99)
- `OPERATION-TYPE` - Received parameter indicating whether to READ or WRITE
- `PASSED-OPERATION` - Linkage parameter for the operation type (READ/WRITE)
- `BALANCE` - Linkage parameter for the balance value being transferred

**Initial Balance:**
- Default account balance: **$1,000.00**
- Format: 6 digits + 2 decimal places (999,999.99)

**Business Rules:**
- **READ Operation**: Copies the current `STORAGE-BALANCE` to the `BALANCE` parameter for the calling program
- **WRITE Operation**: Updates `STORAGE-BALANCE` with the new balance value passed in the `BALANCE` parameter
- **Precision**: All monetary values maintain 2 decimal places (cents)
- **Data Consistency**: Each read/write operation is atomic (single operation)

**Calling Conventions:**
- Called from `Operations` program
- Parameters: 
  - First parameter: Operation type ('READ' or 'WRITE')
  - Second parameter: Balance value (input for WRITE, output for READ)

---

### 3. operations.cob - Business Operations Program

**Program ID:** `Operations`

**Purpose:**
Implements the core business logic for account operations. This program orchestrates the interaction between user input and the data layer, enforcing business rules and validating transactions.

**Key Functions:**

#### View Total Balance
- **Operation Code:** 'TOTAL'
- **Process:** Reads current balance from data layer and displays it
- **User Interaction:** No additional input required

#### Credit Account (Deposit)
- **Operation Code:** 'CREDIT'
- **Process:**
  1. Prompts user to enter credit amount
  2. Reads current balance from data layer
  3. Adds the credit amount to current balance
  4. Writes updated balance back to data layer
  5. Displays new balance to user
- **User Interaction:** Accepts the amount to credit

#### Debit Account (Withdrawal)
- **Operation Code:** 'DEBIT'
- **Process:**
  1. Prompts user to enter debit amount
  2. Reads current balance from data layer
  3. **Validates** that account has sufficient funds (Business Rule)
  4. If sufficient: Subtracts amount and writes new balance; displays confirmation
  5. If insufficient: Displays error message; balance remains unchanged
- **User Interaction:** Accepts the amount to debit

**Data Variables:**
- `OPERATION-TYPE` - Type of operation to perform (TOTAL/CREDIT/DEBIT)
- `AMOUNT` - Monetary amount for credit/debit operations (PIC 9(6)V99)
- `FINAL-BALANCE` - Current account balance used for calculations

**Business Rules:**

| Rule | Description |
|------|-------------|
| **Insufficient Funds Check** | Debit operations are rejected if the requested amount exceeds the current balance |
| **Atomic Transactions** | Each operation (read-modify-write) is treated as a single unit |
| **Balance Format** | All amounts maintain 2 decimal places (currency format) |
| **Operation Validation** | Only valid operation codes (TOTAL/CREDIT/DEBIT) are processed |
| **User Feedback** | All operations display confirmation messages with the resulting balance |
| **No Negative Balances** | The system prevents the account balance from going negative |

---

## Student Account Business Rules

### Account Management Policies

1. **Minimum Balance Protection**
   - Accounts cannot have negative balances
   - Debit (withdrawal) requests that would result in a negative balance are rejected

2. **Credit Operations**
   - Any positive amount can be credited to an account
   - Credits are applied immediately
   - No upper limit on account balance

3. **Debit Operations**
   - Only amounts up to the current balance can be debited
   - System validates sufficiency before processing
   - Insufficient balance returns an error message

4. **Balance Inquiry**
   - Displays the current account balance with 2 decimal places
   - Balance is always read from persistent storage

5. **Data Persistence**
   - All balance changes are immediately written to storage
   - System maintains consistency across operations
   - Initial account balance is $1,000.00

### Account Types Supported
- Student financial accounts with transaction history tracking

### Financial Constraints
- **Decimal Precision:** All amounts are maintained to the nearest cent (2 decimal places)
- **Maximum Balance:** 999,999.99 (6 digits before decimal)
- **Minimum Balance:** 0.00 (never negative)

---

## Program Call Hierarchy

```
MainProgram (main.cob)
    ↓
    └─→ Operations (operations.cob)
            ↓
            └─→ DataProgram (data.cob)
```

**Flow:**
1. User runs `MainProgram` (main.cob)
2. MainProgram presents menu and accepts user choice
3. MainProgram calls `Operations` with the operation type
4. Operations processes the business logic
5. Operations calls `DataProgram` to read/write balance data
6. Control returns to MainProgram to display results and re-prompt

---

## Technical Specifications

### Language Version
- COBOL (Standard COBOL)

### Data Types
- **Numeric:** `PIC 9(6)V99` - Used for all monetary amounts (6 digits + 2 decimal places)
- **Character:** `PIC X(3)`, `PIC X(6)` - Used for operation codes and flags

### Inter-Program Communication
- **Mechanism:** CALL statement with USING clause
- **Parameter Passing:** By reference (default COBOL behavior)
- **Return Method:** GOBACK statement

### Variable Scoping
- **WORKING-STORAGE:** Local variables maintained across procedure divisions
- **LINKAGE SECTION:** Variables passed as parameters between programs

---

## Modernization Notes

This system is a candidate for modernization because:

1. **Legacy Language** - COBOL requires specialized expertise to maintain
2. **Limited Integration** - Menu-driven CLI interface lacks modern API capabilities
3. **No Error Handling** - Minimal exception handling for edge cases
4. **Data Persistence Limitations** - In-memory storage only; no database integration
5. **User Interface** - Text-based menu system; no web/mobile interface
6. **Testing Challenges** - Difficult to unit test; requires manual interaction

### Recommended Modernization Path
- Migrate to a modern language (Java, Python, C#, etc.)
- Implement RESTful API for account operations
- Integrate with a relational database (PostgreSQL, MySQL, etc.)
- Add comprehensive error handling and validation
- Implement automated testing frameworks
- Add logging and monitoring capabilities
- Consider microservices architecture for scalability

---

## Appendix: Operation Codes

| Code | Operation | Called By |
|------|-----------|-----------|
| TOTAL | View current balance | MainProgram (option 1) |
| CREDIT | Add funds to account | MainProgram (option 2) |
| DEBIT | Withdraw funds from account | MainProgram (option 3) |
| READ | Retrieve balance from storage | Operations (read operation) |
| WRITE | Update balance in storage | Operations (write operation) |

---

## Sequence Diagrams - Data Flow

### Complete Application Flow

The following diagram shows the overall interaction between user, main program, operations, and data storage:

```mermaid
sequenceDiagram
    actor User
    participant Main as MainProgram<br/>(main.cob)
    participant Ops as Operations<br/>(operations.cob)
    participant Data as DataProgram<br/>(data.cob)
    participant Store as Storage<br/>(Balance: 1000.00)

    User->>Main: Run Program
    Main->>User: Display Menu
    User->>Main: Select Option (1-3)
    Main->>Ops: CALL Operations<br/>with operation type
    
    alt Option 1: View Balance (TOTAL)
        Ops->>Data: CALL DataProgram<br/>using 'READ', BALANCE
        Data->>Store: Read STORAGE-BALANCE
        Data->>Ops: Return current balance
        Ops->>User: Display "Current balance: $X.XX"
    else Option 2: Credit Account (CREDIT)
        Ops->>User: Prompt "Enter credit amount"
        User->>Ops: Enter amount
        Ops->>Data: CALL DataProgram<br/>using 'READ', BALANCE
        Data->>Store: Read STORAGE-BALANCE
        Data->>Ops: Return current balance
        Note over Ops: ADD amount to BALANCE
        Ops->>Data: CALL DataProgram<br/>using 'WRITE', NEW-BALANCE
        Data->>Store: Write NEW-BALANCE<br/>to STORAGE-BALANCE
        Data->>Ops: Return
        Ops->>User: Display "Amount credited.<br/>New balance: $X.XX"
    else Option 3: Debit Account (DEBIT)
        Ops->>User: Prompt "Enter debit amount"
        User->>Ops: Enter amount
        Ops->>Data: CALL DataProgram<br/>using 'READ', BALANCE
        Data->>Store: Read STORAGE-BALANCE
        Data->>Ops: Return current balance
        
        alt Sufficient Funds
            Note over Ops: Check if BALANCE >= AMOUNT
            Note over Ops: SUBTRACT amount<br/>from BALANCE
            Ops->>Data: CALL DataProgram<br/>using 'WRITE', NEW-BALANCE
            Data->>Store: Write NEW-BALANCE<br/>to STORAGE-BALANCE
            Data->>Ops: Return
            Ops->>User: Display "Amount debited.<br/>New balance: $X.XX"
        else Insufficient Funds
            Note over Ops: Check if BALANCE >= AMOUNT<br/>FAILS
            Ops->>User: Display "Insufficient funds<br/>for this debit."
            Note over Store: Balance remains<br/>unchanged
        end
    end
    
    Main->>User: Display Menu (loop back)
    User->>Main: Select Option 4
    Main->>User: Display "Exiting...<br/>Goodbye!"
    Main->>Main: STOP RUN
```

### View Balance Flow (Detailed)

This diagram shows the specific data flow when a user views their account balance:

```mermaid
sequenceDiagram
    actor User
    participant Main as MainProgram
    participant Ops as Operations
    participant Data as DataProgram
    participant Store as Storage

    User->>Main: Select Option 1<br/>(View Balance)
    Main->>Ops: CALL Operations<br/>using 'TOTAL'
    Ops->>Data: CALL DataProgram<br/>using 'READ', balance_param
    Data->>Data: MOVE PASSED-OPERATION<br/>to OPERATION-TYPE
    Data->>Store: IF OPERATION-TYPE = 'READ'<br/>MOVE STORAGE-BALANCE to BALANCE
    Store-->>Data: Return STORAGE-BALANCE<br/>(1000.00)
    Data-->>Ops: GOBACK with balance
    Ops->>Ops: DISPLAY balance
    Ops-->>Main: GOBACK
    Main->>Main: Display Menu
```

### Credit Account Flow (Detailed)

This diagram shows the specific data flow when crediting (depositing) funds:

```mermaid
sequenceDiagram
    actor User
    participant Main as MainProgram
    participant Ops as Operations
    participant Data as DataProgram
    participant Store as Storage

    User->>Main: Select Option 2<br/>(Credit Account)
    Main->>Ops: CALL Operations<br/>using 'CREDIT'
    Ops->>User: DISPLAY "Enter credit amount"
    User->>Ops: ACCEPT amount (e.g., 500.00)
    Ops->>Data: CALL DataProgram<br/>using 'READ', balance_param
    Data->>Store: MOVE STORAGE-BALANCE<br/>to BALANCE
    Store-->>Data: Return STORAGE-BALANCE<br/>(1000.00)
    Data-->>Ops: GOBACK with balance
    Ops->>Ops: ADD amount TO balance<br/>(1000.00 + 500.00 = 1500.00)
    Ops->>Data: CALL DataProgram<br/>using 'WRITE', new_balance
    Data->>Data: MOVE PASSED-OPERATION<br/>to OPERATION-TYPE
    Data->>Store: IF OPERATION-TYPE = 'WRITE'<br/>MOVE new_balance TO STORAGE-BALANCE
    Store->>Store: Update balance to 1500.00
    Data-->>Ops: GOBACK
    Ops->>User: DISPLAY "Amount credited.<br/>New balance: 1500.00"
    Ops-->>Main: GOBACK
```

### Debit Account Flow (Detailed with Validation)

This diagram shows the specific data flow when debiting (withdrawing) funds, including the validation logic:

```mermaid
sequenceDiagram
    actor User
    participant Main as MainProgram
    participant Ops as Operations
    participant Data as DataProgram
    participant Store as Storage

    User->>Main: Select Option 3<br/>(Debit Account)
    Main->>Ops: CALL Operations<br/>using 'DEBIT'
    Ops->>User: DISPLAY "Enter debit amount"
    User->>Ops: ACCEPT amount
    Ops->>Data: CALL DataProgram<br/>using 'READ', balance_param
    Data->>Store: MOVE STORAGE-BALANCE<br/>to BALANCE
    Store-->>Data: Return STORAGE-BALANCE
    Data-->>Ops: GOBACK with balance
    
    alt balance >= debit_amount
        Ops->>Ops: SUBTRACT amount FROM balance
        Ops->>Data: CALL DataProgram<br/>using 'WRITE', new_balance
        Data->>Store: MOVE new_balance<br/>TO STORAGE-BALANCE
        Store->>Store: Update balance
        Data-->>Ops: GOBACK
        Ops->>User: DISPLAY "Amount debited.<br/>New balance: $X.XX"
    else balance < debit_amount
        Ops->>User: DISPLAY "Insufficient funds<br/>for this debit."
        Note over Store: No write operation<br/>Balance unchanged
    end
    
    Ops-->>Main: GOBACK
```

### Data Flow Summary

**Key Data Flow Patterns:**

1. **Read Operation:**
   - Operations → DataProgram (READ) → Storage (retrieve STORAGE-BALANCE) → DataProgram → Operations

2. **Write Operation:**
   - Operations (calculate) → DataProgram (WRITE) → Storage (update STORAGE-BALANCE) → DataProgram → Operations

3. **Business Logic:**
   - User Input → MainProgram → Operations (validate & calculate) → DataProgram → Storage → Response to User

4. **Validation Points:**
   - Main program validates menu choice (1-4)
   - Operations validates debit amount against current balance
   - DataProgram handles read/write operations atomically

---

**Documentation Version:** 1.0  
**Last Updated:** 2026-12-08  
**Author:** Copilot
