# Modernize your legacy code with GitHub Copilot

## Account Management System

The original COBOL application manages one account for the lifetime of the
process. It starts at **1,000.00** and offers four menu choices: view balance,
credit, debit, and exit. A debit is rejected when it exceeds the balance.
The balance has six whole digits and two fractional digits; credits wrap at
1,000,000.00, as in the COBOL field. There are no account records, deletion
operations, transaction history, or persistent storage.

The Node.js modernization retains those rules using integer cents. Enter
non-negative amounts with up to six whole digits and two decimal places.
Invalid input is rejected rather than relying on COBOL's input conversion.
Both interfaces ask for confirmation before submitting a transaction and
provide a ledger of successful credits and debits, newest first. The browser
uses popups for confirmation and transaction results. The ledger, like the
balance, is held in memory and resets when its process restarts. If a
transaction response is lost, refresh and review the ledger before retrying:
the server may already have processed it.

### Run

Requires Node.js 20 or newer. There are no external dependencies.

```sh
npm start       # terminal menu
npm run web     # account details at http://127.0.0.1:3000
npm test        # unit, API, terminal and browser interaction tests
```

Set `PORT` to change the browser server port. The server binds to localhost and
is intended for local use, not deployment as a multi-user banking service.
Each terminal invocation has its own account; all browser clients connected to
one server share a separate account. Both reset to 1,000.00 when their process
restarts. The original source remains in `src/cobol`.

The [Node.js data flow](docs/NODEJS.md) and [stakeholder test plan](docs/NODEJS_TESTPLAN.md)
document the modernized application alongside the separate legacy documentation.
The root commands above run `src/modernized-accounting`; the separate
`src/accounting` directory contains another Node.js conversion.

### Modernization phases

1. Analyze and run the COBOL application to establish the existing rules.
2. Implement the shared Node.js account logic and legacy-style terminal menu.
3. Add a browser account detail page, confirmations, loading and error feedback.
4. Verify account rules and both interfaces with automated tests.

<img src="https://octodex.github.com/images/Professortocat_v2.png" align="right" height="200px" />

Hey Edmund-Kueh!

Mona here. I'm done preparing your exercise. Hope you enjoy! 💚

Remember, it's self-paced so feel free to take a break! ☕️

[![](https://img.shields.io/badge/Go%20to%20Exercise-%E2%86%92-1f883d?style=for-the-badge&logo=github&labelColor=197935)](https://github.com/hackathon-blue-snake-13/01-modernize/issues/1)

---

&copy; 2025 GitHub &bull; [Code of Conduct](https://www.contributor-covenant.org/version/2/1/code_of_conduct/code_of_conduct.md) &bull; [MIT License](https://gh.io/mit)

