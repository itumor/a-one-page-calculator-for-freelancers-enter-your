# Tasks

## 1. Page that turns weeks off and weekly hours into billable hours of a year (billable-hours-of-year) (R1, R2, R3, R4, R5)

- [ ] 1.1 A new single web page with two labelled number inputs: weeks off per year and billable hours per week
- [ ] 1.2 A short note at the billable hours input: hours that a client pays for, without admin, sales or training
- [ ] 1.3 The calculation in the browser: (52 minus weeks off) multiplied by billable hours per week, shown as "Billable hours of a year" and updated on every change of an input
- [ ] 1.4 A message at the input for a value that cannot be right: weeks off below 0 or above 52, billable hours per week below 0 or above 168
- [ ] 1.5 Assumption: The freelancer also enters weeks off per year and billable hours per week. Why: Without hours there is no hourly rate.
- [ ] 1.6 Assumption: The calculation runs in the browser and the page works on a phone and a computer. Why: The maths is simple enough to need no server, and a one-page tool is often opened on a phone.
- [ ] 1.7 Test: Calculation test: 8 weeks off and 25 hours give 1100, 12 weeks off and 25 hours give 1000, 52 weeks off and 25 hours give 0
- [ ] 1.8 Test: Page test: enter 8 and 25, read 1100, then set weeks off to 53 and see the message and no result
- [ ] 1.9 Test: Page test at widths of 360 and 1280 pixels: both inputs and the result are visible without sideways scrolling

## 2. Income goal and costs give the minimum rate (minimum-rate-result) (R5, R6, R7, R8, R9), waits for 1

- [ ] 2.1 Inputs for income goal and costs, both per year, on the page that already has weeks off per year and billable hours per week. The page shows no currency and has a short note that the rate is in the same currency as the entered amounts.
- [ ] 2.2 The result labelled "Minimum rate" per hour: income goal plus costs, divided by the billable hours of a year, updated on every change of an input. A rate that is not a whole number is rounded up to the next whole number, and the calculation display says that it was rounded up.
- [ ] 2.3 Messages instead of a rate for amounts below 0 and for 0 billable hours of a year
- [ ] 2.4 Assumption: All amounts are entered per year, and their total is divided by the billable hours of a year. Why: It is the simplest calculation that turns the entered numbers into an hourly rate.
- [ ] 2.5 Assumption: The page shows how the rate was calculated and calls it a minimum rate. Why: The calculation knows nothing about the market, so the label must not promise more.
- [ ] 2.6 Assumption: The calculation runs in the browser and the page works on a phone and a computer. Why: The maths is simple enough to need no server, and a one-page tool is often opened on a phone.
- [ ] 2.7 Assumption: success: With entered amounts that total 66,000 per year, 8 weeks off and 25 billable hours per week, the page shows 60 per hour. Why: A worked example makes the calculation checkable by anyone.
- [ ] 2.8 Test: Calculation test: 60000 plus 6000 with 1100 hours gives 60, and with 1000 hours gives 66
- [ ] 2.9 Test: Calculation test: 0 billable hours of a year gives no rate and no division error
- [ ] 2.10 Test: Page test: fill in all four inputs, read the label and the rate, then empty income goal and see the rate disappear
- [ ] 2.11 Test: Calculation test: 60000 plus 6100 with 1100 hours gives 61, because the rate is rounded up
- [ ] 2.12 Test: Page test: no currency is shown, and the note says that the rate is in the same currency as the entered amounts

## 3. Short display of how the minimum rate was calculated (rate-calculation-display) (R5, R10), waits for 2

- [ ] 3.1 A short display next to the minimum rate with three steps: income goal plus costs gives the yearly total, (52 minus weeks off) multiplied by billable hours per week gives the billable hours of a year, yearly total divided by billable hours of a year gives the minimum rate
- [ ] 3.2 The display uses the entered numbers and the same calculation as the rate, and changes together with it
- [ ] 3.3 Assumption: The page shows how the rate was calculated and calls it a minimum rate. Why: The calculation knows nothing about the market, so the label must not promise more.
- [ ] 3.4 Assumption: The outcome is a minimum hourly rate that a freelancer gets in one visit and can trace back to the numbers entered. Why: A rate that cannot be traced would not be trusted when quoting to a client.
- [ ] 3.5 Assumption: All amounts are entered per year, and their total is divided by the billable hours of a year. Why: It is the simplest calculation that turns the entered numbers into an hourly rate.
- [ ] 3.6 Assumption: success: With entered amounts that total 66,000 per year, 8 weeks off and 25 billable hours per week, the page shows 60 per hour. Why: A worked example makes the calculation checkable by anyone.
- [ ] 3.7 Test: Page test: enter 60000, 6000, 8 and 25, and compare each of the three steps with the expected numbers
- [ ] 3.8 Test: Page test: change weeks off to 12 and check that rate and display both show 66
- [ ] 3.9 Test: Page test: empty one input and check that the display is gone

## 4. Put the calculator page at a web address (publish-calculator-page) (R11, R12, R13), waits for 3

- [ ] 4.1 The finished static page published at a web address, with access as answered in the open questions
- [ ] 4.2 Written steps for publishing a changed version of the page
- [ ] 4.3 A trial in which five freelancers use the published page without help, with the time until each one sees a rate written down
- [ ] 4.4 Assumption: depends: A place to host one static web page must exist before launch. Why: A page that calculates in the browser needs nothing else to run.
- [ ] 4.5 Assumption: impact: No existing program or data changes, because the page is new and stands alone. Why: Nothing was mentioned that it would replace or connect to.
- [ ] 4.6 Assumption: success: At least 4 of 5 freelancers who try the page get a rate within 2 minutes without help. Why: The value of a one-page tool is speed, and five testers are easy to find.
- [ ] 4.7 Test: Open the web address on one phone and one computer, enter the example with the result 60, and compare rate and calculation display
- [ ] 4.8 Test: Publish a small visible text change by the written steps, check it at the web address, and take it back
