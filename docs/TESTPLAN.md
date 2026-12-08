# Account management test plan

## Purpose and setup

This plan is for stakeholder validation of the COBOL business rules and the
Node.js improvements. Record the observed results and change the status to
Pass or Fail after each execution; **Not run** means it has not yet been
validated by a stakeholder.

- **COBOL:** compile with `cobc -x src/cobol/main.cob src/cobol/operations.cob src/cobol/data.cob -o accountsystem`, then run `./accountsystem`.
- **Node.js terminal:** run `npm start`. Confirm transactions by entering `yes`.
- **Node.js browser:** run `npm run web` and open `http://127.0.0.1:3000`. Confirm transactions in the popup.
- Unless stated otherwise, start a fresh process for each case. Each account
  begins at 1,000.00. Browser clients connected to the same web process share
  its account; the terminal and COBOL processes use separate accounts.
- For a case marked **both**, execute it once in COBOL and once in each Node.js
  interface. The COBOL interface has no confirmations or transaction ledger.
  Balances may display leading zeroes, for example `001000.00`.

## Legacy business rules and compatibility

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status (Pass/Fail) | Comments |
|---|---|---|---|---|---|---|---|
| BR-01 | Initial balance | Both; fresh process | View balance. | Balance is 1,000.00. | Not recorded | Not run | Establishes the opening amount. |
| BR-02 | Repeated balance reads | Both; fresh process | View balance twice. | Both reads show 1,000.00; reading does not change it. | Not recorded | Not run | In the browser, use refresh for the second read. |
| BR-03 | Credit an account | Both; fresh process | Credit 50.25, then view balance. | Credit succeeds; balance is 1,050.25 on both the result and subsequent read. | Not recorded | Not run | Node.js requires confirmation. |
| BR-04 | Debit within available funds | Both; fresh process | Debit 50.25, then view balance. | Debit succeeds; balance is 949.75. | Not recorded | Not run | |
| BR-05 | Debit exactly the available balance | Both; fresh process | Debit 1,000.00; view balance. | Debit succeeds; balance is 0.00. | Not recorded | Not run | Equality is permitted. |
| BR-06 | Reject debit above balance | Both; fresh process | Debit 1,000.01; then view balance. | Insufficient-funds message appears; balance remains 1,000.00. | Not recorded | Not run | |
| BR-07 | Debit from an empty account | Both; fresh process | Debit 1,000.00; then debit 0.01 and view balance. | First debit succeeds; second is rejected; balance remains 0.00. | Not recorded | Not run | |
| BR-08 | Zero-value credit and debit | Both; fresh process | Credit 0.00, then debit 0.00; view balance. | Both operations succeed and balance remains 1,000.00. | Not recorded | Not run | Node.js records both successful operations. |
| BR-09 | Consecutive operations and cents | Both; fresh process | Credit 0.01 twice; debit 0.01; view balance. | Final balance is 1,000.01; no rounding error occurs. | Not recorded | Not run | |
| BR-10 | Balance field overflow | Both; fresh process | Credit 99,999.99 ten times; view balance. | The six-whole-digit balance wraps to 999.90. | Not recorded | Not run | This is the existing COBOL behavior; obtain stakeholder approval before changing it. |
| BR-11 | Invalid menu choice | COBOL or Node.js terminal; fresh process | Enter menu option 9, then view balance. | Invalid-choice message appears; menu returns and balance is 1,000.00. | Not recorded | Not run | Browser has no numeric menu. |
| BR-12 | Exit | COBOL or Node.js terminal; fresh process | Select option 4. | Goodbye message appears and the process exits. | Not recorded | Not run | Node.js also has option 5 for the ledger. |
| BR-13 | Balance is not persistent | Both; fresh process | Credit 10.00; exit or stop the process; start it again and view balance. | New process starts at 1,000.00. | Not recorded | Not run | COBOL and Node.js are in-memory systems. |
| BR-14 | Six-digit input difference | COBOL and Node.js; fresh process; GnuCOBOL 3.1.2 for COBOL | Credit 999999.99 and view balance. | COBOL on this runtime reads the first eight input characters and shows 999.90 after overflow; Node.js accepts the full amount and shows 999.99. | Not recorded | Not run | Input conversion is runtime-dependent; this is a known modernization difference for stakeholder review. |

## Node.js improvements

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status (Pass/Fail) | Comments |
|---|---|---|---|---|---|---|---|
| NI-01 | Invalid amount validation | Fresh Node.js process | Try an empty amount, -1, 1.001, 1000000, and non-numeric text as credit amounts. | Each is rejected; balance and ledger remain unchanged. | Not recorded | Not run | Browser form validation can prevent the confirmation popup; terminal reports an error. |
| NI-02 | Decimal amount formats | Fresh Node.js process | Credit 1, then 1.5, then 1.05. | Each is accepted; balance becomes 1,003.55. Ledger displays 1.00, 1.50 and 1.05. | Not recorded | Not run | |
| NI-03 | Cancel credit and debit | Fresh Node.js process | Start a credit and cancel at confirmation; repeat for a debit. View balance and ledger. | Neither operation is submitted; balance is 1,000.00 and ledger is empty. | Not recorded | Not run | In the browser also verify Escape cancels the confirmation. |
| NI-04 | Confirm before submission | Fresh Node.js process | Enter a valid credit; inspect the confirmation before accepting it; confirm. | Operation and amount are shown before submission; balance changes only after confirmation. | Not recorded | Not run | Browser uses a custom dialog; terminal requires `yes`. |
| NI-05 | Empty ledger | Fresh Node.js process | Open the browser detail page or select terminal option 5. | An empty-ledger message is shown, without invented transactions. | Not recorded | Not run | |
| NI-06 | Signed ledger and running balances | Fresh Node.js process | Credit 50.25, then debit 20.00; view ledger. | Newest entry is debit -20.00 with balance 1,030.25; next is credit +50.25 with balance 1,050.25. Browser credit is green and debit is red. Both have timestamps. | Not recorded | Not run | Signs and type labels also identify the operations without color. |
| NI-07 | Rejected debit is not recorded | Fresh Node.js process | Credit 10.00; attempt debit 2,000.00; view ledger and balance. | Error is shown; balance remains 1,010.00 and only the credit appears in the ledger. | Not recorded | Not run | |
| NI-08 | Ledger resets with its process | Fresh Node.js process | Make a transaction; restart the terminal or web server; view ledger. | Ledger is empty and balance is 1,000.00. | Not recorded | Not run | There is no persistent transaction history. |
| NI-09 | Shared browser account and refresh | One running web server; open two browser tabs | Credit 10.00 in tab A; refresh balance in tab B. | Tab B displays 1,010.00 and the credit in its ledger. | Not recorded | Not run | Existing tabs update on refresh, not automatically. |
| NI-10 | Separate terminal and browser accounts | Fresh Node.js terminal and web server | Credit 10.00 in the terminal; refresh the browser account. | Terminal shows 1,010.00; browser remains at 1,000.00 with an empty ledger. | Not recorded | Not run | Each process owns its in-memory account. |
| NI-11 | Loading and duplicate submission prevention | Browser; use network throttling so a request remains pending | Refresh or confirm a transaction and observe the page while waiting. | Loading indicator is visible and transaction controls and refresh are disabled until the request finishes; one confirmed submission creates one ledger entry. | Not recorded | Not run | |
| NI-12 | Insufficient-funds popup | Browser; fresh web server | Attempt to debit 1,000.01 and confirm. | Custom error popup reports insufficient funds; dismissing it leaves the balance and ledger unchanged. | Not recorded | Not run | No default browser alert is used. |
| NI-13 | Transaction response lost | Browser; running web server; browser network tools available | Interrupt the connection during a confirmed transaction; read the popup. Restore the connection and refresh before retrying. | Popup warns that the transaction may have been processed and directs the user to review the ledger. Refresh shows the server's actual balance and ledger. | Not recorded | Not run | A lost response alone cannot establish whether the transaction was applied. |
| NI-14 | Keyboard interaction with popups | Browser; fresh web server | Use keyboard navigation to open confirmation; cancel with Escape; submit again, confirm and dismiss the result with the keyboard. | Dialogs are usable without a mouse; Escape cancels without submitting; the confirmed transaction is recorded once. | Not recorded | Not run | |
