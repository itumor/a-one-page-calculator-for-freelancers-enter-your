'use strict';

// Runs the page's own script against a small document that is built here from
// the page file. Start with: node --test tests/rate-calculation-display.test.js

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'calculator', 'index.html'), 'utf8');
const script = /<script>([\s\S]*?)<\/script>/.exec(html)[1];
const styles = /<style>([\s\S]*?)<\/style>/.exec(html)[1];
const display = html.slice(html.indexOf('<div id="calculation"'), html.indexOf('<p id="minimum-rate-message"'));

const INPUTS = ['income-goal', 'costs', 'weeks-off', 'weekly-hours'];
const LINES = ['calculation-total', 'calculation-hours', 'calculation-rate'];
const EXAMPLE = ['60000', '6000', '8', '25'];

// Opens the page. Only elements that the page file has can be found.
function openPage() {
  const elements = new Map();
  for (const [tag, id] of html.matchAll(/<[^>]*\sid="([^"]*)"[^>]*>/g)) {
    assert.ok(!elements.has(id), `only one element has the id ${id}`);
    const listeners = [];
    elements.set(id, {
      value: '',
      textContent: '',
      hidden: /\shidden[\s>]/.test(tag),
      setAttribute() {},
      addEventListener(type, listener) { if (type === 'input') listeners.push(listener); },
      input() { for (const listener of listeners) listener(); },
    });
  }
  const byId = (id) => {
    assert.ok(elements.has(id), `there is an element with the id ${id}`);
    return elements.get(id);
  };
  const context = vm.createContext({ window: { addEventListener() {} }, document: { getElementById: byId } });
  vm.runInContext(script, context);

  return {
    type(id, text) {
      byId(id).value = text;
      byId(id).input();
    },
    fill(...values) { INPUTS.forEach((id, i) => this.type(id, values[i])); },
    rate: () => byId('minimum-rate').textContent,
    // The three number lines, or null if the display is not shown.
    steps() {
      const lines = LINES.map((id) => byId(id).textContent);
      assert.equal(byId('calculation').hidden, byId('minimum-rate-result').hidden, 'shown only with a rate');
      if (byId('calculation').hidden) {
        assert.deepEqual(lines, ['', '', ''], 'no old numbers are left in the hidden display');
        return null;
      }
      assert.equal(lines[2].match(/\d+(\.\d+)?/g).at(-1), this.rate(), 'the last number is the minimum rate');
      return lines;
    },
  };
}

test('the worked example shows its three steps', () => {
  const page = openPage();
  page.fill(...EXAMPLE);
  assert.deepEqual(page.steps(), ['60000 + 6000 = 66000', '(52 - 8) x 25 = 1100', '66000 / 1100 = 60']);
});

test('changing weeks off to 12 gives 66 in the rate and in the display', () => {
  const page = openPage();
  page.fill(...EXAMPLE);
  page.type('weeks-off', '12');
  assert.equal(page.rate(), '66');
  assert.deepEqual(page.steps(), ['60000 + 6000 = 66000', '(52 - 12) x 25 = 1000', '66000 / 1000 = 66']);
});

test('a rate that is not whole shows the exact value and that it was rounded up', () => {
  const page = openPage();
  page.fill('60000', '6100', '8', '25');
  assert.equal(page.steps()[2], '66100 / 1100 = 60.09, rounded up to 61');
  page.type('costs', '6000');
  assert.equal(page.steps()[2], '66000 / 1100 = 60');
});

test('the exact value is cut off, and 00 is explained as slightly above', () => {
  const page = openPage();
  page.fill('60996', '0', '12', '25');
  assert.equal(page.steps()[2], '60996 / 1000 = 60.99, rounded up to 61');
  page.type('income-goal', '60004');
  assert.equal(page.steps()[2], '60004 / 1000 = 60.00, slightly above 60, rounded up to 61');
  page.fill('0.01', '0', '0', '168');
  assert.equal(page.steps()[2], '0.01 / 8736 = 0.00, slightly above 0, rounded up to 1');
});

test('decimal entries are exact, with a point or a comma', () => {
  const page = openPage();
  for (const goal of ['66.33', '66,33']) {
    page.fill(goal, '0', '51', '1.1');
    assert.deepEqual(page.steps(),
      ['66.33 + 0 = 66.33', '(52 - 51) x 1.1 = 1.1', '66.33 / 1.1 = 60.30, rounded up to 61']);
  }
  page.type('income-goal', '66');
  assert.equal(page.steps()[2], '66 / 1.1 = 60');
  page.fill('0.1', '0.2', '51', '0.3');
  assert.deepEqual(page.steps(), ['0.1 + 0.2 = 0.3', '(52 - 51) x 0.3 = 0.3', '0.3 / 0.3 = 1']);
});

test('amounts of 0 and very large amounts are shown exactly', () => {
  const page = openPage();
  page.fill('0', '0', '8', '25');
  assert.deepEqual(page.steps(), ['0 + 0 = 0', '(52 - 8) x 25 = 1100', '0 / 1100 = 0']);
  page.fill('110000000000000000000000.01', '0', '8', '25');
  assert.equal(page.steps()[2],
    '110000000000000000000000.01 / 1100 = 100000000000000000000.00, slightly above 100000000000000000000, '
    + 'rounded up to 100000000000000000001');
});

test('without a rate the display is not shown', () => {
  const page = openPage();
  assert.equal(page.steps(), null, 'on opening');
  const wrong = INPUTS.flatMap((id) => ['', 'abc', '-1'].map((text) => [id, text]));
  for (const [id, text] of [...wrong, ['weeks-off', '52'], ['weekly-hours', '0']]) {
    page.fill(...EXAMPLE);
    assert.notEqual(page.steps(), null);
    page.type(id, text);
    assert.equal(page.steps(), null, `${id}: "${text}"`);
  }
});

test('each step names its numbers in words above the number line', () => {
  const text = display.replace(/<p id="([^"]*)">/g, '[$1]').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  assert.equal(text, 'Income goal + costs = yearly total [calculation-total] '
    + '(52 - weeks off per year) x billable hours per week = billable hours of a year [calculation-hours] '
    + 'Yearly total / billable hours of a year = minimum rate [calculation-rate]');
});

// There is no browser here, so the layout is checked through its rules. The
// real widths of 360 and 1280 pixels are checked by hand.
test('the display stands below the rate and its lines may wrap', () => {
  assert.ok(html.indexOf('id="minimum-rate-result"') < html.indexOf('id="calculation"'));
  assert.match(display, /^<div id="calculation" class="panel" hidden>/);
  assert.match(styles, /body \{[^}]*overflow-wrap: anywhere/);
  assert.match(styles, /\.results \{[^}]*minmax\(0, 1fr\)/);
  assert.match(styles, /\.panel \{[^}]*min-width: 0/);
  assert.doesNotMatch(styles, /nowrap|white-space|overflow-x|overflow:/);
  assert.doesNotMatch(display, /&nbsp;|\u00a0|<table|<pre|style=/);
});
