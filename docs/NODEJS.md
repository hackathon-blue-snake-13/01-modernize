# Account management data flow

The Node.js application provides a browser interface and a terminal menu. Each
terminal process has its own in-memory account; browser clients share the
separate account in their server process. Each account starts at 1,000.00 and
resets when its process restarts. There is no deletion operation.
Successful transactions are recorded in an in-memory ledger for the same
process; cancelled and rejected transactions are not recorded.

For stakeholder validation, see the [Node.js and COBOL test plan](./NODEJS_TESTPLAN.md).

## Sequence diagram

```mermaid
sequenceDiagram
    actor User
    participant Browser as Browser detail page
    participant Server as Node.js web server
    participant WebAccount as Server account logic
    participant CLI as Terminal menu
    participant CLIAccount as Terminal account logic

    Note over WebAccount,CLIAccount: Separate in-memory balances, each initially 1,000.00
    alt Browser interface
        User->>Browser: Open account details
        Browser->>Server: GET /
        Server-->>Browser: HTML
        Browser->>Server: GET /app.js and /styles.css
        Server-->>Browser: JavaScript and styles
        Browser->>Browser: Show loading indicator
        Browser->>Server: GET /api/account
        Server->>WebAccount: Read balance
        WebAccount-->>Server: Current balance and ledger
        Server-->>Browser: Balance and transactions
        Browser->>Browser: Hide loading indicator
        Browser-->>User: Display account details
        opt Refresh balance
            User->>Browser: Select refresh
            Browser->>Browser: Show loading indicator
            Browser->>Server: GET /api/account
            Server->>WebAccount: Read balance
            WebAccount-->>Server: Current balance and ledger
            Server-->>Browser: Balance and transactions
            Browser->>Browser: Hide loading indicator
            Browser-->>User: Display current balance
        end
        opt Credit or debit
            User->>Browser: Enter operation and amount
            Browser->>Browser: Validate form input
            Browser-->>User: Request confirmation
            alt Cancelled
                User->>Browser: Cancel
                Browser-->>User: Show cancellation
            else Confirmed
                User->>Browser: Confirm
                Browser->>Browser: Show loading and disable controls
                Browser->>Server: POST /api/transactions with operation and amount
                Server->>WebAccount: Validate and transact
                alt Valid transaction with sufficient funds
                    WebAccount->>WebAccount: Update balance and record transaction
                    WebAccount-->>Server: New balance and ledger
                    Server-->>Browser: New balance and transactions
                    Browser-->>User: Display balance, ledger and success popup
                else Invalid transaction or insufficient funds
                    WebAccount-->>Server: Error, balance unchanged
                    Server-->>Browser: Error response
                    Browser-->>User: Display error popup
                end
                Browser->>Browser: Hide loading and enable controls
            end
        end
    else Terminal interface
        loop Until exit
            CLI-->>User: Display menu
            User->>CLI: Select option
            alt View balance
                CLI->>CLIAccount: Read balance
                CLIAccount-->>CLI: Current balance
                CLI-->>User: Display balance
            else View transactions
                CLI->>CLIAccount: Read ledger
                CLIAccount-->>CLI: Transactions
                CLI-->>User: Display ledger
            else Credit or debit
                CLI-->>User: Request amount
                User->>CLI: Enter amount
                CLI->>CLIAccount: Validate amount
                alt Invalid amount
                    CLIAccount-->>CLI: Validation error
                    CLI-->>User: Display error
                else Valid amount
                    CLIAccount-->>CLI: Valid
                    CLI-->>User: Request confirmation
                    alt Cancelled
                        User->>CLI: Cancel
                        CLI-->>User: Show cancellation
                    else Confirmed
                        User->>CLI: Confirm
                        CLI->>CLIAccount: Transact operation and amount
                        alt Valid transaction with sufficient funds
                            CLIAccount->>CLIAccount: Update balance and record transaction
                            CLIAccount-->>CLI: New balance
                            CLI-->>User: Display new balance
                        else Insufficient funds
                            CLIAccount-->>CLI: Error, balance unchanged
                            CLI-->>User: Display error
                        end
                    end
                end
            else Exit
                CLI-->>User: Goodbye
            else Invalid menu choice
                CLI-->>User: Display invalid choice
            end
        end
    end
```
