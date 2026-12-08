# Student Account Management System - Test Plan

## Overview
This test plan documents comprehensive test cases for the Student Account Management System COBOL application. These tests validate all business logic, user interactions, data operations, and edge cases. This plan is designed to be executed against the COBOL application and later migrated to automated tests in the Node.js migration.

## Test Environment
- **Application:** Student Account Management System (COBOL)
- **Initial Account Balance:** $1,000.00
- **Data Type:** Numeric with 2 decimal places (PIC 9(6)V99)
- **Maximum Balance:** $999,999.99
- **Minimum Balance:** $0.00

---

## Test Cases

### Section 1: Application Startup & Menu Navigation

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|---|---|---|---|---|---|---|---|
| TC-001 | Application starts successfully | None | 1. Run ./accountsystem | Application displays main menu with options 1-4 | | | |
| TC-002 | Menu displays correctly on startup | Application running | 1. Launch application | Menu shows: "Account Management System", options 1-4 with descriptions, prompt for user choice | | | |
| TC-003 | Initial balance is set to $1,000.00 | Application running | 1. Launch application 2. Select option 1 (View Balance) | Display shows balance of 1000.00 | | | |
| TC-004 | Menu loops after operation completes | Application running, any operation completed | 1. Complete any operation (1-3) | Menu re-displays for next selection | | | |
| TC-005 | Exit option terminates application | Application running at menu | 1. Select option 4 (Exit) | Application displays goodbye message and terminates | | | |

---

### Section 2: Menu Input Validation

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|---|---|---|---|---|---|---|---|
| TC-006 | Valid menu choice 1 accepted | Application at menu | 1. Enter 1 | Application accepts input and processes View Balance | | | |
| TC-007 | Valid menu choice 2 accepted | Application at menu | 1. Enter 2 | Application accepts input and processes Credit Account | | | |
| TC-008 | Valid menu choice 3 accepted | Application at menu | 1. Enter 3 | Application accepts input and processes Debit Account | | | |
| TC-009 | Valid menu choice 4 accepted | Application at menu | 1. Enter 4 | Application accepts input and exits gracefully | | | |
| TC-010 | Invalid choice 0 rejected | Application at menu | 1. Enter 0 | Display "Invalid choice, please select 1-4." and redisplay menu | | | |
| TC-011 | Invalid choice 5 rejected | Application at menu | 1. Enter 5 | Display "Invalid choice, please select 1-4." and redisplay menu | | | |
| TC-012 | Invalid choice 9 rejected | Application at menu | 1. Enter 9 | Display "Invalid choice, please select 1-4." and redisplay menu | | | |
| TC-013 | Invalid choice -1 rejected | Application at menu | 1. Enter -1 | Display "Invalid choice, please select 1-4." and redisplay menu | | | |
| TC-014 | Non-numeric input rejected | Application at menu | 1. Enter 'A' | Display "Invalid choice, please select 1-4." and redisplay menu | | | |
| TC-015 | Special character input rejected | Application at menu | 1. Enter '@' | Display "Invalid choice, please select 1-4." and redisplay menu | | | |

---

### Section 3: View Balance Operation (Option 1)

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|---|---|---|---|---|---|---|---|
| TC-016 | View balance - initial state | Application at menu | 1. Select option 1 | Display "Current balance: 1000.00" (or similar format) | | | |
| TC-017 | View balance - no side effects | Application at menu, balance = 1000.00 | 1. Select option 1 2. Note displayed balance 3. Select option 1 again | Both displays show 1000.00 (no unintended changes) | | | |
| TC-018 | View balance displays with 2 decimals | Application at menu | 1. Select option 1 | Balance displayed as X.XX format with exactly 2 decimal places | | | |
| TC-019 | View balance - read-only operation | Application at menu | 1. Select option 1 2. No amount input requested | No prompt for input, operation completes without modification attempt | | | |
| TC-020 | View balance - returns to menu | Application performed View Balance | After operation completes | Menu re-displays automatically for next selection | | | |

---

### Section 4: Credit Account Operation (Option 2) - Happy Path

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|---|---|---|---|---|---|---|---|
| TC-021 | Credit account - basic operation | Application at menu, balance = 1000.00 | 1. Select option 2 2. Enter amount 500.00 | Display "Amount credited. New balance: 1500.00" | | | |
| TC-022 | Credit account - balance increases | Application at menu, balance = 1000.00 | 1. Note initial balance 2. Select option 2 3. Enter 100.00 4. Note new balance | New balance = initial + 100.00 = 1100.00 | | | |
| TC-023 | Credit account - small amount | Application at menu, balance = 1000.00 | 1. Select option 2 2. Enter 0.01 | Display "Amount credited. New balance: 1000.01" | | | |
| TC-024 | Credit account - large amount | Application at menu, balance = 1000.00 | 1. Select option 2 2. Enter 50000.00 | Display "Amount credited. New balance: 51000.00" | | | |
| TC-025 | Credit account - zero amount | Application at menu, balance = 1000.00 | 1. Select option 2 2. Enter 0.00 | Display "Amount credited. New balance: 1000.00" (balance unchanged) | | | |
| TC-026 | Credit account - multiple times in sequence | Application at menu, balance = 1000.00 | 1. Select option 2, enter 100.00 2. Select option 2, enter 200.00 | After first: 1100.00; After second: 1300.00 (cumulative) | | | |
| TC-027 | Credit account - maintains 2 decimal precision | Application at menu, balance = 1000.00 | 1. Select option 2 2. Enter 50.5 | Display "New balance: 1050.50" (adds .00 if missing) | | | |
| TC-028 | Credit account - returns to menu | Credit operation completed | After operation completes | Menu re-displays for next selection | | | |

---

### Section 5: Credit Account Operation (Option 2) - Edge Cases & Validation

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|---|---|---|---|---|---|---|---|
| TC-029 | Credit near maximum balance | Application at menu, balance = 999900.00 | 1. Select option 2 2. Enter 99.99 | Display "Amount credited. New balance: 999999.99" | | | |
| TC-030 | Credit at maximum balance | Application at menu, balance = 999999.99 | 1. Select option 2 2. Enter any positive amount | System handles gracefully (overflow behavior defined) | | | |
| TC-031 | Credit with negative amount | Application at menu, balance = 1000.00 | 1. Select option 2 2. Enter -100.00 | Behavior depends on business rule (reject or treat as debit) | | | |
| TC-032 | Credit - non-numeric input | Application at menu, balance = 1000.00 | 1. Select option 2 2. Enter 'ABC' | Error handling (reject with error message or use default) | | | |
| TC-033 | Credit - special character input | Application at menu, balance = 1000.00 | 1. Select option 2 2. Enter '@#$' | Error handling (reject with error message or use default) | | | |

---

### Section 6: Debit Account Operation (Option 3) - Happy Path

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|---|---|---|---|---|---|---|---|
| TC-034 | Debit account - basic operation | Application at menu, balance = 1000.00 | 1. Select option 3 2. Enter amount 500.00 | Display "Amount debited. New balance: 500.00" | | | |
| TC-035 | Debit account - balance decreases | Application at menu, balance = 1000.00 | 1. Note initial balance 2. Select option 3 3. Enter 300.00 4. Note new balance | New balance = initial - 300.00 = 700.00 | | | |
| TC-036 | Debit account - small amount | Application at menu, balance = 1000.00 | 1. Select option 3 2. Enter 0.01 | Display "Amount debited. New balance: 999.99" | | | |
| TC-037 | Debit account - large amount | Application at menu, balance = 5000.00 | 1. Select option 3 2. Enter 4000.00 | Display "Amount debited. New balance: 1000.00" | | | |
| TC-038 | Debit account - exact balance amount | Application at menu, balance = 1000.00 | 1. Select option 3 2. Enter 1000.00 | Display "Amount debited. New balance: 0.00" | | | |
| TC-039 | Debit account - multiple times in sequence | Application at menu, balance = 1000.00 | 1. Select option 3, enter 100.00 2. Select option 3, enter 200.00 | After first: 900.00; After second: 700.00 (cumulative) | | | |
| TC-040 | Debit account - maintains 2 decimal precision | Application at menu, balance = 1000.00 | 1. Select option 3 2. Enter 50.5 | Display "New balance: 949.50" (adds .00 if missing) | | | |
| TC-041 | Debit account - returns to menu | Debit operation completed | After operation completes | Menu re-displays for next selection | | | |

---

### Section 7: Debit Account Operation (Option 3) - Insufficient Funds Validation

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|---|---|---|---|---|---|---|---|
| TC-042 | Insufficient funds - exact check at boundary | Application at menu, balance = 500.00 | 1. Select option 3 2. Enter 500.01 | Display "Insufficient funds for this debit." and balance remains 500.00 | | | **CRITICAL BUSINESS RULE** |
| TC-043 | Insufficient funds - moderate amount | Application at menu, balance = 100.00 | 1. Select option 3 2. Enter 200.00 | Display "Insufficient funds for this debit." and balance remains 100.00 | | | |
| TC-044 | Insufficient funds - large debit from small balance | Application at menu, balance = 50.00 | 1. Select option 3 2. Enter 1000.00 | Display "Insufficient funds for this debit." and balance remains 50.00 | | | |
| TC-045 | Insufficient funds - zero balance | Application at menu, balance = 0.00 | 1. Select option 3 2. Enter 0.01 | Display "Insufficient funds for this debit." and balance remains 0.00 | | | **CRITICAL BUSINESS RULE** |
| TC-046 | Insufficient funds - prevents negative balance | Application at menu, balance = 100.00 | 1. Select option 3 2. Enter 101.00 | Display "Insufficient funds for this debit." Balance cannot go negative | | | **CRITICAL BUSINESS RULE** |
| TC-047 | Insufficient funds - balance not modified | Application at menu, balance = 500.00 | 1. Attempt debit 1000.00 2. View balance | Balance still shows 500.00 (unchanged by failed operation) | | | |
| TC-048 | Insufficient funds - no data corruption | Application at menu, balance = 500.00 | 1. Attempt debit 1000.00 2. Attempt valid debit 100.00 | First fails; second succeeds, new balance = 400.00 | | | |

---

### Section 8: Debit Account Operation (Option 3) - Edge Cases & Validation

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|---|---|---|---|---|---|---|---|
| TC-049 | Debit - zero amount | Application at menu, balance = 1000.00 | 1. Select option 3 2. Enter 0.00 | Debit of 0.00 succeeds, balance unchanged at 1000.00 | | | |
| TC-050 | Debit - negative amount | Application at menu, balance = 1000.00 | 1. Select option 3 2. Enter -100.00 | Behavior depends on business rule (reject or treat as credit) | | | |
| TC-051 | Debit - non-numeric input | Application at menu, balance = 1000.00 | 1. Select option 3 2. Enter 'ABC' | Error handling (reject with error message or use default) | | | |
| TC-052 | Debit - special character input | Application at menu, balance = 1000.00 | 1. Select option 3 2. Enter '@#$' | Error handling (reject with error message or use default) | | | |

---

### Section 9: Data Persistence & State Management

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|---|---|---|---|---|---|---|---|
| TC-053 | Balance persists after view | Application at menu, balance = 1000.00 | 1. Select option 1 (view) 2. Select option 1 again | Both views show 1000.00 (view is non-destructive) | | | |
| TC-054 | Balance persists after credit | Application at menu, balance = 1000.00 | 1. Credit 500.00 (new balance 1500.00) 2. View balance | Display shows 1500.00 (credit persisted) | | | |
| TC-055 | Balance persists after debit | Application at menu, balance = 1500.00 | 1. Debit 300.00 (new balance 1200.00) 2. View balance | Display shows 1200.00 (debit persisted) | | | |
| TC-056 | Balance persists through multiple operations | Application at menu, balance = 1000.00 | 1. Credit 500 → 1500 2. Debit 200 → 1300 3. View → 1300 | All operations maintain correct cumulative state | | | |
| TC-057 | Failed debit does not affect balance | Application at menu, balance = 100.00 | 1. Attempt debit 500 (fails) 2. View balance | Balance still 100.00 (failed operation not committed) | | | |
| TC-058 | State consistency across operations | Application at menu | 1. Perform series of mixed operations 2. Verify no data corruption | All balance calculations correct, no missing/extra funds | | | |

---

### Section 10: Decimal Precision & Calculation Accuracy

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|---|---|---|---|---|---|---|---|
| TC-059 | Decimal precision - display format | Application at menu, balance = 1000.00 | 1. Any operation 2. Check display format | Balance always shows with exactly 2 decimal places (X.XX) | | | |
| TC-060 | Decimal precision - cents rounding | Application at menu, balance = 1000.00 | 1. Credit 0.005 or similar ambiguous value | System handles gracefully (rounds or rejects) | | | |
| TC-061 | Decimal precision - penny accuracy | Application at menu, balance = 100.00 | 1. Credit 50.33 2. Debit 0.01 3. Debit 50.32 | Final balance = 100.00 exactly (no rounding errors) | | | |
| TC-062 | Calculation accuracy - large numbers | Application at menu, balance = 999900.00 | 1. Credit 99.99 2. View balance | Display 999999.99 exactly (no arithmetic errors) | | | |
| TC-063 | Calculation accuracy - many operations | Application at menu, balance = 1000.00 | 1. Perform 100 sequential operations 2. Verify final balance | Cumulative calculation is accurate with no drift | | | |

---

### Section 11: User Interaction & Input Handling

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|---|---|---|---|---|---|---|---|
| TC-064 | Prompt text for credit amount | Option 2 selected | 1. Select option 2 | Display prompts "Enter credit amount:" | | | |
| TC-065 | Prompt text for debit amount | Option 3 selected | 1. Select option 3 | Display prompts "Enter debit amount:" | | | |
| TC-066 | Confirmation message after credit | Credit operation completes | 1. Complete credit operation | Display includes "Amount credited" and new balance | | | |
| TC-067 | Confirmation message after debit | Debit operation completes successfully | 1. Complete debit operation | Display includes "Amount debited" and new balance | | | |
| TC-068 | Error message for insufficient funds | Debit amount > balance | 1. Attempt to debit more than balance | Display exactly "Insufficient funds for this debit." | | | |
| TC-069 | Input acceptance - leading zeros | Application at menu, balance = 1000.00 | 1. Select option 2 2. Enter 00100.00 | System accepts and processes as 100.00 | | | |
| TC-070 | Input acceptance - decimal notation | Application at menu, balance = 1000.00 | 1. Select option 2 2. Enter 50.5 (single decimal place) | System accepts and treats as 50.50 | | | |

---

### Section 12: Business Logic Integration Tests

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|---|---|---|---|---|---|---|---|
| TC-071 | Complete transaction cycle | Application at menu, balance = 1000.00 | 1. Credit 500 → 1500 2. Debit 300 → 1200 3. View → 1200 | All operations execute correctly in sequence | | | |
| TC-072 | Alternating credits and debits | Application at menu, balance = 1000.00 | 1. Credit 100 → 1100 2. Debit 50 → 1050 3. Credit 200 → 1250 4. Debit 100 → 1150 | All operations maintain correct balance through alternation | | | |
| TC-073 | Stress test - many small operations | Application at menu, balance = 1000.00 | 1. Execute 50 sequential credits of 10.00 each | Final balance = 1500.00 (50 × 10 = 500 added) | | | |
| TC-074 | Validation and balance enforcement | Application at menu, balance = 500.00 | 1. Try debit 600 (fail) 2. Try debit 500 (succeed) 3. Try debit 1 at 0 (fail) | Validation enforced at each step, balance = 0.00 at end | | | |
| TC-075 | Business rule priority - insufficient funds over other validations | Application at menu, balance = 100.00 | 1. Attempt debit 1000.00 | Insufficient funds error takes priority (not overflow/precision error) | | | |

---

### Section 13: Error Recovery & Application Resilience

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|---|---|---|---|---|---|---|---|
| TC-076 | Recovery from invalid menu choice | Invalid choice entered, menu displayed | 1. Enter invalid choice 2. Enter valid choice | Menu re-displays, valid choice processes normally | | | |
| TC-077 | Recovery from invalid amount input | Invalid amount entered | 1. Attempt credit with invalid input 2. Try valid credit again | Application recovers, next operation processes correctly | | | |
| TC-078 | Recovery from insufficient funds | Debit amount > balance, error shown | 1. Attempt insufficient debit 2. Attempt valid debit | Application recovers, valid debit processes correctly | | | |
| TC-079 | No state corruption after errors | Multiple errors attempted | 1. Generate various errors 2. View balance | Balance is correct, data intact, application stable | | | |
| TC-080 | Menu accessibility after all error conditions | Various error conditions triggered | 1. After each error 2. Check menu re-displays | Menu always re-displays after error handling | | | |

---

### Section 14: Boundary & Extreme Value Testing

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|---|---|---|---|---|---|---|---|
| TC-081 | Minimum balance boundary (0.00) | Application at menu, balance = 0.00 | 1. Select option 1 | Display shows 0.00 exactly | | | |
| TC-082 | Maximum balance boundary (999999.99) | Application at menu, balance = 999999.99 | 1. Select option 1 | Display shows 999999.99 exactly | | | |
| TC-083 | Credit at maximum boundary | Balance = 999999.99 | 1. Try to credit any positive amount | Behavior defined (error or overflow handling) | | | |
| TC-084 | Debit at minimum boundary | Balance = 0.00 | 1. Try to debit 0.01 | Display "Insufficient funds" and balance remains 0.00 | | | |
| TC-085 | Precision at boundary - 999999.99 | Balance = 999999.98 | 1. Credit 0.01 | Display 999999.99 exactly | | | |
| TC-086 | Precision at boundary - 0.00 | Balance = 0.01 | 1. Debit 0.01 | Display 0.00 exactly | | | |

---

### Section 15: Application Exit & Cleanup

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|---|---|---|---|---|---|---|---|
| TC-087 | Graceful exit via menu option 4 | Application at menu | 1. Select option 4 | Display "Exiting the program. Goodbye!" and application terminates | | | |
| TC-088 | No prompt on exit | Application at menu, option 4 selected | 1. Select option 4 | No additional prompts, immediate exit | | | |
| TC-089 | Proper cleanup on exit | Application running, then exit | 1. Run multiple operations 2. Exit application | Application terminates without errors, all processes end cleanly | | | |
| TC-090 | State preservation before exit | Multiple operations performed | 1. Perform operations 2. Exit without viewing final balance 3. Restart app | Upon restart, balance reflects operations (if persistence between runs; else 1000.00) | | | Note: Depends on data persistence requirements |

---

## Test Execution Summary

| Metric | Value |
|--------|-------|
| Total Test Cases | 90 |
| Test Case Categories | 15 |
| Critical Business Rules | 3 (Insufficient Funds validation, No Negative Balance, Decimal Precision) |
| Happy Path Cases | 23 |
| Error/Edge Case Scenarios | 45 |
| Boundary Value Cases | 6 |
| Integration/Stress Test Cases | 16 |

---

## Critical Business Rules to Validate

### Rule 1: Insufficient Funds Prevention
**Description:** No debit transaction shall result in a negative balance.
**Test Cases:** TC-042, TC-043, TC-044, TC-045, TC-046, TC-047, TC-048
**Acceptance Criteria:** 
- System rejects debit if `balance < debit_amount`
- Error message: "Insufficient funds for this debit."
- Balance remains unchanged after rejected debit

### Rule 2: Decimal Precision (2 Decimal Places)
**Description:** All monetary amounts must maintain exactly 2 decimal places (cents precision).
**Test Cases:** TC-018, TC-027, TC-040, TC-059, TC-060, TC-061, TC-062, TC-063
**Acceptance Criteria:**
- Display format: X.XX (always 2 decimals)
- Calculations accurate to nearest cent
- No rounding errors accumulate across operations

### Rule 3: Data Persistence & Consistency
**Description:** Account balance must accurately reflect all operations and persist across interactions.
**Test Cases:** TC-053, TC-054, TC-055, TC-056, TC-057, TC-058
**Acceptance Criteria:**
- Balance updates immediately after each operation
- Failed operations do not affect balance
- Cumulative operations produce correct total

---

## Test Plan Usage for Node.js Migration

### Mapping Test Cases to Unit Tests
- **Menu Validation Tests (TC-006 to TC-015)** → Unit tests for input validation module
- **Operation-Specific Tests (TC-016 to TC-052)** → Unit tests for balance operations (view/credit/debit)
- **Business Logic Tests (TC-034 to TC-048)** → Unit tests for transaction validation

### Mapping Test Cases to Integration Tests
- **Data Persistence Tests (TC-053 to TC-058)** → Integration tests for database layer
- **Complete Transaction Cycle Tests (TC-071 to TC-075)** → End-to-end integration tests
- **Error Recovery Tests (TC-076 to TC-080)** → Application resilience integration tests

### Test Automation Strategy
1. **Phase 1:** Implement unit tests for core business logic (TC-016 to TC-052)
2. **Phase 2:** Implement integration tests for data persistence (TC-053 to TC-058)
3. **Phase 3:** Implement end-to-end tests for complete workflows (TC-071 to TC-090)
4. **Phase 4:** Implement stress/boundary tests (TC-081 to TC-086)

---

## Sign-Off

| Role | Name | Date | Signature |
|------|------|------|-----------|
| Test Plan Author | Copilot | 2026-12-08 | ___ |
| Business Stakeholder Approval | | | ___ |
| QA Lead Approval | | | ___ |

---

**Document Version:** 1.0  
**Last Updated:** 2026-12-08  
**Author:** Copilot  
**Purpose:** Validation & Testing for COBOL to Node.js Migration
