# A one-page calculator for freelancers. Enter your income goal and costs, and it tells you what hourly rate to charge.

## Problem

Freelancers often guess their hourly rate and forget the hours they work without a client, so they may miss their income goal.

## Users

Freelancers who need to set or check their hourly rate.

## Outcome

A freelancer enters their numbers once and gets a minimum hourly rate that they can trace back to those numbers.

## In scope

- One page with inputs for income goal and costs
- Inputs for weeks off per year and billable hours per week
- The resulting hourly rate, labelled as a minimum rate
- A short display of how the rate was calculated

## Out of scope

- Comparisons with other freelancers
- Results per day or per project

## Constraints

- Everything fits on one page
- The calculation runs in the browser, on a phone and on a computer

## Decisions

- The tool is a one-page calculator for freelancers.
- The freelancer enters an income goal and costs, and the result is an hourly rate.

## Assumptions

- The problem is that freelancers guess their hourly rate and forget the hours they work without a client. Why: The idea names the tool but not the problem, and this is the most likely reason to need it.
- The outcome is a minimum hourly rate that a freelancer gets in one visit and can trace back to the numbers entered. Why: A rate that cannot be traced would not be trusted when quoting to a client.
- The freelancer also enters weeks off per year and billable hours per week. Why: Without hours there is no hourly rate.
- All amounts are entered per year, and their total is divided by the billable hours of a year. Why: It is the simplest calculation that turns the entered numbers into an hourly rate.
- The page shows how the rate was calculated and calls it a minimum rate. Why: The calculation knows nothing about the market, so the label must not promise more.
- Comparisons with other freelancers and results per day or per project are left out of the first version. Why: They need outside data or more inputs and are not needed for the one result that was asked for.
- The calculation runs in the browser and the page works on a phone and a computer. Why: The maths is simple enough to need no server, and a one-page tool is often opened on a phone.
- needs: Freelancers need a minimum hourly rate before they quote to a client. Why: Quoting is the moment when a freelancer has to name a rate.
- success: With entered amounts that total 66,000 per year, 8 weeks off and 25 billable hours per week, the page shows 60 per hour. Why: A worked example makes the calculation checkable by anyone.
- success: At least 4 of 5 freelancers who try the page get a rate within 2 minutes without help. Why: The value of a one-page tool is speed, and five testers are easy to find.
- depends: A place to host one static web page must exist before launch. Why: A page that calculates in the browser needs nothing else to run.
- impact: No existing program or data changes, because the page is new and stands alone. Why: Nothing was mentioned that it would replace or connect to.
- alternatives: Sharing a spreadsheet template instead of a web page. Why: The request is for a page, which makes the spreadsheet the closest option not chosen.
- A rate that is not a whole number is rounded up to the next whole number, and the calculation display says that it was rounded up. Why: A minimum rate that is rounded up never falls short of the income goal, and a whole number is easy to quote to a client.
- The page shows no currency and has a short note that the rate is in the same currency as the entered amounts. Why: The calculation is the same in every currency, so freelancers in any country can use the page without an extra setting.

## Risks

- Open point: Is the income goal meant before or after tax, and should the calculator take tax into account at all, and if so, how?
- Open point: Which costs should the freelancer enter: only business costs, or also private ones such as health insurance and pension?
- Open point: Should the numbers that a freelancer enters be stored anywhere, or be gone when the page is closed?
- Open point: Who may open the page: anyone on the internet, or only a certain group?
- Open point: Should the calculator be free to use, or should it earn money, and if so, how?
- Few people may find or choose the page, because similar free calculators exist.
- Freelancers may overestimate their billable hours and get a rate that is too low.
- Freelancers may take the minimum rate for a market rate and charge less than clients would pay.
- Freelancers may misread the result if the page does not say whether the income goal is before or after tax.
- Open point: This describes visible behaviour of the page and appears in tasks 2.1 and 2.12, but no requirement or scenario carries it, so the specification does not hold it and the test in 2.12 has nothing to trace to. What should count?
- Open point: Is the income goal meant before or after tax, and is it enough that the page says so without calculating tax?
- Open point: Should costs cover only business costs, or also private ones such as health insurance and pension?
- Open point: Should the entered numbers be gone when the page is closed?

## Terms

- Billable hours: Hours that a client pays for, without admin, sales or training.
- Minimum rate: The lowest hourly rate that reaches the entered yearly total with the hours entered.
- Billable hours of a year: 52 weeks minus the weeks off, multiplied by the billable hours per week.

## More

- [Roadmap](docs/roadmap.md)
- [Specification](openspec/changes/ideamill-1beea94f74330ee9/proposal.md)
