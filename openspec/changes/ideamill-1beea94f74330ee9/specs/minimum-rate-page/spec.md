# Spec Delta

## Purpose

The freelancer enters income goal, costs, weeks off per year and billable hours per week, and sees the minimum rate together with a short display of how it was calculated.

## ADDED Requirements

### Requirement: Billable hours of a year

The page SHALL show the billable hours of a year, calculated as 52 minus the weeks off multiplied by the billable hours per week, and update them on every change of an input without a reload.

<!-- R1 -->

#### Scenario: Hours from weeks off and weekly hours

- **GIVEN** the page is open
- **WHEN** 8 is entered as weeks off per year
- **AND** 25 is entered as billable hours per week
- **THEN** the page shows 1100 billable hours of a year

#### Scenario: Changed weeks off

- **GIVEN** 8 weeks off per year are entered
- **AND** 25 billable hours per week are entered
- **WHEN** weeks off is changed from 8 to 12
- **THEN** the page shows 1000 billable hours of a year
- **AND** the page has not reloaded

### Requirement: Allowed ranges of weeks and hours

The page SHALL accept only 0 to 52 weeks off per year and 0 to 168 billable hours per week, name the allowed range at an input that is outside it, and show no billable hours of a year while one of the two inputs is empty or outside its range.

<!-- R2 -->

#### Scenario: Too many weeks off

- **GIVEN** the page is open
- **WHEN** weeks off is set to 53
- **THEN** a message at the weeks off input names the allowed range 0 to 52

#### Scenario: Negative weekly hours

- **GIVEN** the page is open
- **WHEN** billable hours per week is set to -1
- **THEN** a message at the billable hours input names the allowed range 0 to 168

#### Scenario: Empty input gives no hours

- **GIVEN** the page shows a number of billable hours of a year
- **WHEN** one of the two inputs is emptied
- **THEN** no number of billable hours of a year is shown

#### Scenario: Input outside its range gives no hours

- **GIVEN** the page shows a number of billable hours of a year
- **WHEN** one of the two inputs is set to a value outside its range
- **THEN** no number of billable hours of a year is shown

### Requirement: Calculation without a network

Once it has loaded, the page SHALL keep updating the result on a changed input without a network connection.

<!-- R3 -->

#### Scenario: Input changed while offline

- **GIVEN** the page has loaded
- **AND** the network is switched off
- **WHEN** an input is changed
- **THEN** the result is updated to match the changed input

### Requirement: Note on billable hours

The page SHALL state in a note at the billable hours input that admin, sales and training do not count.

<!-- R4 -->

#### Scenario: Note at the input

- **WHEN** somebody looks at the billable hours input
- **THEN** a note at that input says that admin does not count
- **AND** the note says that sales does not count
- **AND** the note says that training does not count

### Requirement: One page on narrow and wide screens

The calculator SHALL have all its inputs, the result and the display of the calculation on one page that can be used and read without sideways scrolling at widths of 360 and 1280 pixels.

<!-- R5 -->

#### Scenario: Hours page at 360 pixels

- **GIVEN** the page is 360 pixels wide
- **WHEN** somebody uses the inputs for weeks off and billable hours
- **THEN** the page can be used without sideways scrolling

#### Scenario: Hours page at 1280 pixels

- **GIVEN** the page is 1280 pixels wide
- **WHEN** somebody uses the inputs for weeks off and billable hours
- **THEN** the page can be used without sideways scrolling

#### Scenario: Four inputs and result at 360 pixels

- **GIVEN** the page is 360 pixels wide
- **WHEN** somebody views the four inputs with a result
- **THEN** all four inputs and the result are on the same page
- **AND** no sideways scrolling is needed

#### Scenario: Four inputs and result at 1280 pixels

- **GIVEN** the page is 1280 pixels wide
- **WHEN** somebody views the four inputs with a result
- **THEN** all four inputs and the result are on the same page
- **AND** no sideways scrolling is needed

#### Scenario: Calculation display at 360 pixels

- **GIVEN** the page is 360 pixels wide
- **AND** a minimum rate is shown
- **WHEN** somebody reads the display of the calculation
- **THEN** the display can be read without sideways scrolling

#### Scenario: Calculation display at 1280 pixels

- **GIVEN** the page is 1280 pixels wide
- **AND** a minimum rate is shown
- **WHEN** somebody reads the display of the calculation
- **THEN** the display can be read without sideways scrolling

### Requirement: Minimum rate from the four inputs

The page SHALL show an hourly minimum rate that is the income goal plus costs divided by the billable hours of a year, rounded up to the next whole number and updated on every change of an input without a reload.

<!-- R6 -->

#### Scenario: Worked example

- **GIVEN** the page is open
- **WHEN** 60000 is entered as income goal
- **AND** 6000 is entered as costs
- **AND** 8 is entered as weeks off per year
- **AND** 25 is entered as billable hours per week
- **THEN** the page shows a minimum rate of 60 per hour

#### Scenario: Rate after changed weeks off

- **GIVEN** income goal 60000 and costs 6000 are entered
- **AND** 8 weeks off and 25 billable hours per week are entered
- **WHEN** weeks off is changed from 8 to 12
- **THEN** the page shows a minimum rate of 66 per hour
- **AND** the page has not reloaded

#### Scenario: Costs of zero

- **GIVEN** income goal, weeks off and billable hours per week are valid
- **WHEN** costs is set to 0
- **THEN** a minimum rate is shown

#### Scenario: Rate that is not a whole number

- **GIVEN** the page is open
- **WHEN** 60000 is entered as income goal
- **AND** 6100 is entered as costs
- **AND** 8 is entered as weeks off per year
- **AND** 25 is entered as billable hours per week
- **THEN** the page shows a minimum rate of 61 per hour

### Requirement: No rate without usable inputs

The page SHALL show no rate while one of the four inputs is empty, and a message that says what is wrong when an amount is below 0 or the billable hours of a year are 0.

<!-- R7 -->

#### Scenario: Empty input gives no rate

- **GIVEN** the page shows a minimum rate
- **WHEN** one of the four inputs is emptied
- **THEN** no rate is shown

#### Scenario: Negative income goal

- **GIVEN** the page is open
- **WHEN** income goal is set to a value below 0
- **THEN** a message at the income goal input says that the amount must be 0 or more

#### Scenario: Negative costs

- **GIVEN** the page is open
- **WHEN** costs is set to a value below 0
- **THEN** a message at the costs input says that the amount must be 0 or more

#### Scenario: No billable hours

- **GIVEN** the page is open
- **WHEN** the entered numbers give 0 billable hours of a year
- **THEN** a message says that no rate can be calculated without billable hours

### Requirement: Label of the result

The page SHALL label the resulting hourly rate "Minimum rate" and never call it a market rate or a recommended rate.

<!-- R8 -->

#### Scenario: Result called minimum rate

- **GIVEN** all four inputs are valid
- **WHEN** somebody reads the result
- **THEN** the result carries the label "Minimum rate"
- **AND** the result is not called a market rate
- **AND** the result is not called a recommended rate

### Requirement: Amounts labelled per year

The page SHALL say "per year" in the labels of both income goal and costs.

<!-- R9 -->

#### Scenario: Labels of the two amounts

- **WHEN** somebody reads the labels of the two amount inputs
- **THEN** the label of income goal says "per year"
- **AND** the label of costs says "per year"

### Requirement: Display of the calculation

The page SHALL show, whenever it shows a minimum rate and only then, how that rate follows from the entered numbers through the yearly total and the billable hours of a year, with each number named in words.

<!-- R10 -->

#### Scenario: Three steps of the worked example

- **GIVEN** the page is open
- **WHEN** 60000 is entered as income goal
- **AND** 6000 is entered as costs
- **AND** 8 is entered as weeks off per year
- **AND** 25 is entered as billable hours per week
- **THEN** the display shows the step 60000 + 6000 = 66000
- **AND** the display shows the step (52 - 8) x 25 = 1100
- **AND** the display shows the step 66000 / 1100 = 60

#### Scenario: Display after changed weeks off

- **GIVEN** income goal 60000 and costs 6000 are entered
- **AND** 8 weeks off and 25 billable hours per week are entered
- **WHEN** weeks off is changed from 8 to 12
- **THEN** the display shows 1000 billable hours of a year
- **AND** the display shows a minimum rate of 66

#### Scenario: No display without a rate

- **GIVEN** the display of the calculation is shown
- **WHEN** an input is changed so that no minimum rate is shown
- **THEN** the display of the calculation is not shown

#### Scenario: Same rate in both places

- **GIVEN** a minimum rate is shown
- **WHEN** somebody compares the display with the minimum rate on the page
- **THEN** the last number in the display is the same as the minimum rate on the page

#### Scenario: Numbers named in words

- **GIVEN** a minimum rate is shown
- **WHEN** somebody reads the display of the calculation
- **THEN** a number is named with the words income goal
- **AND** a number is named with the word costs
- **AND** a number is named with the words weeks off
- **AND** a number is named with the words billable hours
- **AND** a number is named with the words minimum rate

### Requirement: Calculator at a web address

The calculator SHALL be available at a web address on a phone and on a computer, with all four inputs and the same result as in the worked example.

<!-- R11 -->

#### Scenario: Opened on a phone

- **GIVEN** the page is published
- **WHEN** the web address is opened on a phone
- **THEN** the page with all four inputs appears

#### Scenario: Opened on a computer

- **GIVEN** the page is published
- **WHEN** the web address is opened on a computer
- **THEN** the page with all four inputs appears

#### Scenario: Worked example on the published page

- **GIVEN** the published page is open
- **WHEN** 60000 is entered as income goal
- **AND** 6000 is entered as costs
- **AND** 8 is entered as weeks off per year
- **AND** 25 is entered as billable hours per week
- **THEN** the published page shows a minimum rate of 60 per hour

### Requirement: Publishing a changed version

The written steps for publishing SHALL make a changed version of the page visible at the web address when somebody follows them.

<!-- R12 -->

#### Scenario: Change published by the written steps

- **GIVEN** the page is published
- **AND** a changed version of the page exists
- **WHEN** somebody follows the written steps with the changed version
- **THEN** the change is visible at the web address

### Requirement: Quick rate without help

The published page SHALL let at least 4 of the 5 freelancers in a trial get a rate within 2 minutes without help.

<!-- R13 -->

#### Scenario: Trial with five freelancers

- **GIVEN** the page is published
- **AND** 5 freelancers take part in the trial
- **WHEN** each freelancer uses the published page without help
- **THEN** at least 4 of the 5 freelancers get a rate within 2 minutes
