# Proposal

**DRAFT**: this specification is not ready to be built. Failed checks: Correct what costs points: the score is 54 of 100, and at least 90 are needed. Answer the open question of the ticket "minimum-rate-result" and take it out there: "Is the income goal meant before or after tax, and should the calculator take tax into account at all, and if so, how?". Answer the open question of the ticket "minimum-rate-result" and take it out there: "Which costs should the freelancer enter: only business costs, or also private ones such as health insurance and pension?". Answer the open question of the ticket "minimum-rate-result" and take it out there: "Should the numbers that a freelancer enters be stored anywhere, or be gone when the page is closed?". Answer the open question of the ticket "minimum-rate-result" and take it out there: "Are costs entered as one yearly amount, or as several amounts that the page adds up?". Answer the open question of the ticket "publish-calculator-page" and take it out there: "Who may open the page: anyone on the internet, or only a certain group?". Answer the open question of the ticket "publish-calculator-page" and take it out there: "Should the calculator be free to use, or should it earn money, and if so, how?". Answer the open question of the ticket "publish-calculator-page" and take it out there: "Where is the page hosted, and under which web address?". Decide the open point of the brief in the interview: "This describes visible behaviour of the page and appears in tasks 2.1 and 2.12, but no requirement or scenario carries it, so the specification does not hold it and the test in 2.12 has nothing to trace to. What should count?". Decide the open point of the brief in the interview: "Is the income goal meant before or after tax, and is it enough that the page says so without calculating tax?". Decide the open point of the brief in the interview: "Should costs cover only business costs, or also private ones such as health insurance and pension?". Decide the open point of the brief in the interview: "Should the entered numbers be gone when the page is closed?". Confirm or correct the critical assumption S15, because nobody knows whether it is true: "The outcome is a minimum hourly rate that a freelancer gets in one visit and can trace back to the numbers entered. Why: A rate that cannot be traced would not be trusted when quoting to a client.". Confirm or correct the critical assumption S16, because nobody knows whether it is true: "The freelancer also enters weeks off per year and billable hours per week. Why: Without hours there is no hourly rate.". Confirm or correct the critical assumption S17, because nobody knows whether it is true: "All amounts are entered per year, and their total is divided by the billable hours of a year. Why: It is the simplest calculation that turns the entered numbers into an hourly rate.". Confirm or correct the critical assumption S18, because nobody knows whether it is true: "The page shows how the rate was calculated and calls it a minimum rate. Why: The calculation knows nothing about the market, so the label must not promise more.". Confirm or correct the critical assumption S20, because nobody knows whether it is true: "The calculation runs in the browser and the page works on a phone and a computer. Why: The maths is simple enough to need no server, and a one-page tool is often opened on a phone.". Confirm or correct the critical assumption S22, because nobody knows whether it is true: "success: With entered amounts that total 66,000 per year, 8 weeks off and 25 billable hours per week, the page shows 60 per hour. Why: A worked example makes the calculation checkable by anyone.". Confirm or correct the critical assumption S23, because nobody knows whether it is true: "success: At least 4 of 5 freelancers who try the page get a rate within 2 minutes without help. Why: The value of a one-page tool is speed, and five testers are easy to find.". Confirm or correct the critical assumption S39, because nobody knows whether it is true: "A rate that is not a whole number is rounded up to the next whole number, and the calculation display says that it was rounded up. Why: A minimum rate that is rounded up never falls short of the income goal, and a whole number is easy to quote to a client.".

## Why

Freelancers often guess their hourly rate and forget the hours they work without a client, so they may miss their income goal.

Outcome: A freelancer enters their numbers once and gets a minimum hourly rate that they can trace back to those numbers.

Needs:

- Freelancers need a minimum hourly rate before they quote to a client.

Success criteria:

- With entered amounts that total 66,000 per year, 8 weeks off and 25 billable hours per week, the page shows 60 per hour.
- At least 4 of 5 freelancers who try the page get a rate within 2 minutes without help.

## What Changes

A single web page is built on which a freelancer enters an income goal, costs, weeks off per year and billable hours per week, and gets a minimum hourly rate. The path from the inputs to the minimum rate comes first, and the display of how the rate was calculated follows. The idea is small, so one milestone and one epic deliver all of it.

- One page from numbers to minimum rate: The freelancer enters income goal, costs, weeks off per year and billable hours per week, and sees the minimum rate together with a short display of how it was calculated.

## Capabilities

### New Capabilities

- `minimum-rate-page`: One page from numbers to minimum rate: The freelancer enters income goal, costs, weeks off per year and billable hours per week, and sees the minimum rate together with a short display of how it was calculated.

## Impact

Users: Freelancers who need to set or check their hourly rate.

- Impact: No existing program or data changes, because the page is new and stands alone.
- Dependency: A place to host one static web page must exist before launch.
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
- Assumption: depends: A place to host one static web page must exist before launch. Why: A page that calculates in the browser needs nothing else to run.
- Assumption: impact: No existing program or data changes, because the page is new and stands alone. Why: Nothing was mentioned that it would replace or connect to.
- Assumption: alternatives: Sharing a spreadsheet template instead of a web page. Why: The request is for a page, which makes the spreadsheet the closest option not chosen.
- Assumption: A rate that is not a whole number is rounded up to the next whole number, and the calculation display says that it was rounded up. Why: A minimum rate that is rounded up never falls short of the income goal, and a whole number is easy to quote to a client.
- Assumption: The page shows no currency and has a short note that the rate is in the same currency as the entered amounts. Why: The calculation is the same in every currency, so freelancers in any country can use the page without an extra setting.
- Risk: Open point: Is the income goal meant before or after tax, and should the calculator take tax into account at all, and if so, how?
- Risk: Open point: Which costs should the freelancer enter: only business costs, or also private ones such as health insurance and pension?
- Risk: Open point: Should the numbers that a freelancer enters be stored anywhere, or be gone when the page is closed?
- Risk: Open point: Who may open the page: anyone on the internet, or only a certain group?
- Risk: Open point: Should the calculator be free to use, or should it earn money, and if so, how?
- Risk: Few people may find or choose the page, because similar free calculators exist.
- Risk: Freelancers may overestimate their billable hours and get a rate that is too low.
- Risk: Freelancers may take the minimum rate for a market rate and charge less than clients would pay.
- Risk: Freelancers may misread the result if the page does not say whether the income goal is before or after tax.
- Risk: Open point: This describes visible behaviour of the page and appears in tasks 2.1 and 2.12, but no requirement or scenario carries it, so the specification does not hold it and the test in 2.12 has nothing to trace to. What should count?
- Risk: Open point: Is the income goal meant before or after tax, and is it enough that the page says so without calculating tax?
- Risk: Open point: Should costs cover only business costs, or also private ones such as health insurance and pension?
- Risk: Open point: Should the entered numbers be gone when the page is closed?
- Constraint: Everything fits on one page
- Constraint: The calculation runs in the browser, on a phone and on a computer
- High risk: minimum-rate-result: Income goal and costs give the minimum rate
