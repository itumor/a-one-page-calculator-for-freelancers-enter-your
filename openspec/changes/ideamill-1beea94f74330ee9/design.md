# Design

## Context

Freelancers often guess their hourly rate and forget the hours they work without a client, so they may miss their income goal.

- Constraint: Everything fits on one page
- Constraint: The calculation runs in the browser, on a phone and on a computer
- Assumption: The problem is that freelancers guess their hourly rate and forget the hours they work without a client. Why: The idea names the tool but not the problem, and this is the most likely reason to need it.
- Assumption: The outcome is a minimum hourly rate that a freelancer gets in one visit and can trace back to the numbers entered. Why: A rate that cannot be traced would not be trusted when quoting to a client.
- Assumption: The freelancer also enters weeks off per year and billable hours per week. Why: Without hours there is no hourly rate.
- Assumption: All amounts are entered per year, and their total is divided by the billable hours of a year. Why: It is the simplest calculation that turns the entered numbers into an hourly rate.
- Assumption: The page shows how the rate was calculated and calls it a minimum rate. Why: The calculation knows nothing about the market, so the label must not promise more.
- Assumption: Comparisons with other freelancers and results per day or per project are left out of the first version. Why: They need outside data or more inputs and are not needed for the one result that was asked for.
- Assumption: The calculation runs in the browser and the page works on a phone and a computer. Why: The maths is simple enough to need no server, and a one-page tool is often opened on a phone.
- Assumption: needs: Freelancers need a minimum hourly rate before they quote to a client. Why: Quoting is the moment when a freelancer has to name a rate.
- Assumption: success: With entered amounts that total 66,000 per year, 8 weeks off and 25 billable hours per week, the page shows 60 per hour. Why: A worked example makes the calculation checkable by anyone.
- Assumption: success: At least 4 of 5 freelancers who try the page get a rate within 2 minutes without help. Why: The value of a one-page tool is speed, and five testers are easy to find.
- Assumption: depends: A place to host one static web page must exist before launch. Why: A page that calculates in the browser needs nothing else to run. State: unknown.
- Assumption: impact: No existing program or data changes, because the page is new and stands alone. Why: Nothing was mentioned that it would replace or connect to. State: unknown.
- Assumption: alternatives: Sharing a spreadsheet template instead of a web page. Why: The request is for a page, which makes the spreadsheet the closest option not chosen.
- Assumption: A rate that is not a whole number is rounded up to the next whole number, and the calculation display says that it was rounded up. Why: A minimum rate that is rounded up never falls short of the income goal, and a whole number is easy to quote to a client.
- Assumption: The page shows no currency and has a short note that the rate is in the same currency as the entered amounts. Why: The calculation is the same in every currency, so freelancers in any country can use the page without an extra setting.
- Term: Billable hours: Hours that a client pays for, without admin, sales or training.
- Term: Minimum rate: The lowest hourly rate that reaches the entered yearly total with the hours entered.
- Term: Billable hours of a year: 52 weeks minus the weeks off, multiplied by the billable hours per week.

### Current State

The repo held only planning documents before ticket `billable-hours-of-year`, so there was no earlier code that this plan builds on. That ticket adds the page in `calculator/index.html` and its tests in `tests/calculator.test.js`.

## Goals / Non-Goals

**Goals:**

- One page with inputs for income goal and costs
- Inputs for weeks off per year and billable hours per week
- The resulting hourly rate, labelled as a minimum rate
- A short display of how the rate was calculated

**Non-Goals:**

- Comparisons with other freelancers
- Results per day or per project
- Not in `billable-hours-of-year`: Inputs for income goal and costs, and the minimum rate
- Not in `billable-hours-of-year`: Storing the entered numbers
- Not in `billable-hours-of-year`: Publishing the page at a web address
- Not in `minimum-rate-result`: The display of how the rate was calculated
- Not in `minimum-rate-result`: Results per day or per project
- Not in `minimum-rate-result`: Comparisons with other freelancers
- Not in `rate-calculation-display`: A change to how the minimum rate is calculated
- Not in `rate-calculation-display`: Charts, or saving and sending the calculation
- Not in `publish-calculator-page`: Advertising the page or making it easier to find in search engines
- Not in `publish-calculator-page`: A server that calculates the rate

## Decisions

- The tool is a one-page calculator for freelancers.
- The freelancer enters an income goal and costs, and the result is an hourly rate.

Rejected alternatives:

- Sharing a spreadsheet template instead of a web page Why not: It is awkward on a phone, and its formulas are easy to break by accident.

### Technical Decisions

- The page is one file that includes its styles and its script, without a framework or a build step. Why: Four inputs and three formulas need no more. With one file nothing is left to load later, which supports R3, and publishing a change means replacing one file. Not taken: A web framework with a build step: adds tools and updates that a page with one small calculation does not pay back.; Separate files for styles and script: easier to split up, but a new page could meet an old cached script, and publishing would have to keep several files in step.
- One calculation returns all intermediate values, and both the rate and the calculation display are drawn from it. Why: The last number in the display has to equal the minimum rate, and freelancers only trust a rate that they can trace. Not taken: The display calculates its steps itself: two calculations could drift apart, above all in rounding.
- Entered decimals are converted to whole numbers before calculating, and the rate is rounded up only once, at the end. Why: Rounding up turns the smallest decimal error into a rate that is one too high, and the display would then contradict the result. Not taken: Ordinary decimal arithmetic with rounding up: right for the worked examples, but can be one too high for entries with decimals.; Subtracting a tiny tolerance before rounding up: simpler, but can hide a real remainder, so the rate would fall short of the income goal.
- The page recalculates everything on every change of an input. Why: R1 and R6 ask for updates on every change, and the calculation is so small that a full recalculation costs nothing noticeable. Old partial results cannot remain. Not taken: A button that starts the calculation: contradicts R1 and R6 and leaves an old rate next to new inputs.; Updating only the affected values: saves no noticeable time and makes outdated results possible.
- The inputs are text inputs with a decimal keyboard, and the page reads and checks the typed text itself. Why: Number inputs treat 60,000 and 60.000 differently by browser and language, and can read 60 without a message. Reading the text itself gives one rule everywhere, and the page can say at the input what is wrong. Not taken: The number inputs of the browser: give an empty value for text that they cannot read, so the page could not say what is wrong.; Accepting thousands separators: the meaning of a comma or a point would have to be guessed for each country.
- Until the open question on storing is answered, the page stores no entries. Why: The entries are personal financial data, and the result is meant to be reached in one visit. Storing can be added later without changing the calculation. Not taken: Storing in the browser: spares typing on a second visit, but leaves income data on shared devices and is not asked for by any requirement.; Entries in the web address for sharing: income data would end up in the browser history and in forwarded links.
- Costs are built as one yearly amount until the open question on several amounts is answered. Why: The acceptance criteria and R7 speak of four inputs. The calculation only takes the cost total, so a later list of amounts would change the page but not the formula. Not taken: Several cost amounts that the page adds up: may help freelancers not to forget costs, but adds inputs that the requirements do not name and lengthens the way to a rate.
- The page has no usage measurement. Why: The goal of the plan is checked by the trial with five freelancers, and without measurement no entry leaves the device. Not taken: An analytics service from another party: would show use and drop-offs, but brings foreign code onto a page with income data.

### Proposed Architecture

The calculator is one static page that a host delivers once. Everything after that happens in the browser.

Every change of an input starts the same one-way sequence:

- Read all inputs and check each one.
- Calculate the billable hours of a year, the yearly total and the minimum rate in one place.
- Redraw messages, billable hours, rate and calculation display from that one result.

The rate and its display come from the same result, so they cannot contradict each other.

The page loads nothing later and sends nothing, so it keeps working without a network once it has loaded (R3).

The tickets build this in layers: hours first, then the rate, then the display, then publishing. Each layer extends the same result and does not calculate on its own.

### Components

All parts are new.

- Page: holds the four labelled inputs, the notes, the message places, the results and the layout for 360 to 1280 pixels. It is one file that includes its styles and its script.
- Input check: turns each input into a valid number or a reason why there is none. It alone knows the allowed ranges.
- Calculation: takes checked numbers and returns billable hours, yearly total, unrounded rate and minimum rate. It knows nothing about the page, so the calculation tests can call it directly.
- Output: shows or hides messages, results and the calculation display. It does no arithmetic.
- Publishing steps: a written guide for putting a changed version at the web address, checking it and taking it back.

Ticket `billable-hours-of-year` creates the page, the input check, the hours part of the calculation and the output.

Ticket `minimum-rate-result` adds the two amounts and the rate. Ticket `rate-calculation-display` only extends the output.

Ticket `publish-calculator-page` adds the publishing steps and changes no calculation.

### Contracts

Inputs:

- Income goal per year: 0 or more.
- Costs per year: 0 or more. 0 is a valid entry and differs from empty.
- Weeks off per year: 0 to 52.
- Billable hours per week: 0 to 168.
- Decimals are accepted in all four, because no ticket limits them to whole numbers. A number is a minus sign if there is one, digits, and if needed one decimal point or comma followed by one or two digits. Everything else, such as 60.000, 60,000, 1e3 or abc, is not a number.

Calculation:

- Billable hours of a year = (52 minus weeks off) multiplied by billable hours per week.
- Yearly total = income goal plus costs.
- Minimum rate = yearly total divided by billable hours of a year, rounded up to the next whole number. A whole result stays as it is.

Messages:

- Weeks off or hours out of range: the message at that input names 0 to 52 or 0 to 168.
- Amount below 0: the message at that input says that the amount must be 0 or more.
- Text that is not a number: the message at that input asks for a number, with "Enter a number such as 60000 or 66.33" at the amounts and "Enter a number such as 8 or 7.5" at weeks off and billable hours.
- 0 billable hours of a year: a message in place of the rate says that no rate can be calculated without billable hours.
- Empty input: the message at that input asks for the missing number. It is there from the opening of the page, and no result that depends on the input is shown.

Calculation display:

- Three steps, as in 60000 + 6000 = 66000, (52 - 8) x 25 = 1100, 66000 / 1100 = 60, with each number named in words.
- If the rate was rounded, the last step shows the unrounded value to two decimals, marked as approximate, and then the rounded rate. For 66100 / 1100 that is about 60.09, rounded up to 61.
- The last number is always the minimum rate.

There are no calls to other systems and no settings.

### Data And States

The entered numbers and the result exist only in the open page. The page writes them to no browser storage, no cookie and no web address.

Whether numbers should be stored is still open. Until it is answered, not storing is the state that gets built.

A browser may refill inputs itself after a reload, or bring back an earlier state of the page. The page therefore tells the browser not to fill in the inputs, and clears all of them whenever it is loaded or brought back from the browser's memory. Then it draws messages and results once, so that they match the empty inputs.

Each input is in one of four states: empty, not a number, out of range, or valid.

The billable hours of a year have two states:

- Hidden, while weeks off or weekly hours is not valid.
- Shown, when both are valid. 0 is shown as 0.

The minimum rate has three states:

- Replaced by the message, when the billable hours of a year are 0, whatever the amounts are.
- Hidden, while any of the four inputs is not valid.
- Shown together with the calculation display, when all four are valid and the hours are above 0.

The billable hours do not depend on the amounts, so they stay visible while income goal or costs is empty or wrong.

If income goal and costs are both 0, the rate is 0. The tickets do not forbid this.

### Security And Privacy

Income goal and costs are personal financial data. They never leave the device, because the page sends nothing.

The page includes no scripts, fonts or analytics from other parties, as those could read the entries or learn about the visit.

Entered values are shown only as checked numbers and as plain text, so an entry cannot bring code into the page.

The host sees the usual data of a page request, such as the network address. What it keeps depends on the host, which is still open.

The address must be served over an encrypted connection, so nobody on the way can change the page and its result.

Only people who maintain the page may publish. Somebody with publishing access could replace the page with one that collects entries.

Who may open the page is open. A limit to a group must be enforced by the host, because a check inside a static page can be bypassed.

### Failures

- Wrong or missing entry: the dependent result disappears in the same update, so an old rate never stands next to new inputs.
- 0 billable hours: this is checked before the division, so neither infinity nor an error text appears.
- Decimal error: ordinary decimal arithmetic can land just above a whole number and round up one too far. The calculation avoids this by working with whole numbers, and a test with decimal entries covers it.
- Script does not run: the page shows a fixed note that the calculator needs JavaScript, instead of inputs without a reaction.
- Network lost after loading: nothing changes for the freelancer. A reload without a network may fail, which R3 allows.
- Host not reachable: the page does not open. There is no second host in this plan.
- Faulty version published: the check with the worked example after each publishing is meant to find it, and the previous version is put back.
- Rate misread: the label "Minimum rate" and the note on hours that do not count reduce this. The question of before or after tax stays a real risk until it is answered, and the label of income goal must then say it.

### Performance And Reliability

One calculation is a handful of operations, so the page recalculates everything on every change without a noticeable delay.

The number of visitors only loads the host, which delivers one small file per visit. No expected number of visitors is known.

Availability is that of the host. The plan sets no target for it.

The time that matters is the freelancer's: at least 4 of 5 must reach a rate within 2 minutes without help (R13).

Very large amounts must not break the layout at 360 pixels. Long numbers in the calculation display wrap onto the next line.

### Compatibility

The page is new and stands alone, so no existing users, data or callers notice anything.

It has to work in browsers on phones and on computers. Which browser versions count is not settled, so the page uses only features that are common in current browsers.

At 360 pixels all parts stand below each other. At 1280 pixels they may stand side by side. There is no sideways scrolling at either width (R5).

The inputs are text inputs that ask phones for a keyboard with digits and a decimal separator.

Every browser and language reads the same text in the same way, because the page does it itself. A decimal point and a decimal comma count the same. An entry that is not a number by this rule gets the message that asks for a number.

The page shows no currency, so it works the same in every country.

### Observability

The page reports nothing from operation, because it sends nothing. Errors on a freelancer's device therefore stay unseen unless somebody reports them.

What shows that it works:

- After each publishing, the worked example gives 60 on a phone and on a computer, and the display shows the expected three steps.
- A small version mark on the page shows which version the web address delivers.
- The trial records for each of the five freelancers the time until a rate appeared, and where they hesitated.

Whether the host offers visit counts or an outage notice depends on the host, which is open.

How often the page is used and where people give up is not measured in this version.

## Risks / Trade-offs

- Few people may find or choose the page, because similar free calculators exist.
- Freelancers may overestimate their billable hours and get a rate that is too low.
- Freelancers may take the minimum rate for a market rate and charge less than clients would pay.
- Freelancers may misread the result if the page does not say whether the income goal is before or after tax.

This change has 13 requirements. More than 10 in one change are hard to review, so think about splitting it.

## Migration Plan

### Migration

There is no old page and no data to move. The steps lead from nothing to a published page:

- Build the page with weeks off, weekly hours and billable hours of a year.
- Settle the questions on tax, on which costs count, on one or several cost amounts and on storing. They can change labels, inputs or the calculation of `minimum-rate-result`.
- Add income goal, costs and the minimum rate.
- Add the calculation display.
- Settle host, web address, access and whether the calculator is free.
- Publish, then check the worked example with the result 60 on one phone and one computer.
- Go through the publishing steps once with a small visible text change and take it back.
- Run the trial with five freelancers on the published page.

If fewer than 4 of 5 succeed, the points where they got stuck are changed and the trial is repeated with people who do not know the page yet.

### Rollback

Every published version of the file is kept, so going back means publishing the previous one by the same written steps.

Afterwards the worked example is checked again at the web address.

The first version has no predecessor. Going back from it means taking the page offline.

No stored data has to be restored, because the page stores none.

A page that is already open keeps the faulty version until it is reloaded. Rates that a freelancer has already quoted to a client cannot be taken back.

## Open Questions

- Is the income goal meant before or after tax, and should the calculator take tax into account at all, and if so, how?
- Which costs should the freelancer enter: only business costs, or also private ones such as health insurance and pension?
- Should the numbers that a freelancer enters be stored anywhere, or be gone when the page is closed?
- Who may open the page: anyone on the internet, or only a certain group?
- Should the calculator be free to use, or should it earn money, and if so, how?
- This describes visible behaviour of the page and appears in tasks 2.1 and 2.12, but no requirement or scenario carries it, so the specification does not hold it and the test in 2.12 has nothing to trace to. What should count?
- Is the income goal meant before or after tax, and is it enough that the page says so without calculating tax?
- Should costs cover only business costs, or also private ones such as health insurance and pension?
- Should the entered numbers be gone when the page is closed?
- `minimum-rate-result`: Is the income goal meant before or after tax, and should the calculator take tax into account at all, and if so, how?
- `minimum-rate-result`: Which costs should the freelancer enter: only business costs, or also private ones such as health insurance and pension?
- `minimum-rate-result`: Should the numbers that a freelancer enters be stored anywhere, or be gone when the page is closed?
- `minimum-rate-result`: Are costs entered as one yearly amount, or as several amounts that the page adds up?
- `rate-calculation-display`: Is the income goal meant before or after tax, and should the calculator take tax into account at all, and if so, how?
- `publish-calculator-page`: Who may open the page: anyone on the internet, or only a certain group?
- `publish-calculator-page`: Should the calculator be free to use, or should it earn money, and if so, how?
- `publish-calculator-page`: Where is the page hosted, and under which web address?
