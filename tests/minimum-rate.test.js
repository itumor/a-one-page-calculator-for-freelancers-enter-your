'use strict';

// Runs the page's own script against a small document that is built here from
// the page file. Start with: node --test tests/minimum-rate.test.js

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'calculator', 'index.html'), 'utf8');
const script = /<script>([\s\S]*?)<\/script>/.exec(html)[1];
const styles = /<style>([\s\S]*?)<\/style>/.exec(html)[1];
const markup = html.replace(/<(script|style)>[\s\S]*?<\/\1>/g, '');

const INPUTS = ['income-goal', 'costs', 'weeks-off', 'weekly-hours'];
const AMOUNTS = ['income-goal', 'costs'];
const EXAMPLE = ['60000', '6000', '8', '25'];
const NO_HOURS = 'No rate can be calculated without billable hours.';

// --- Small document ---------------------------------------------------------

const VOID_TAGS = new Set(['meta', 'link', 'input', 'br', 'hr', 'img']);

function makeElement(tag, attributes, parent) {
  const listeners = [];
  return {
    tag,
    attributes,
    parent,
    hidden: 'hidden' in attributes,
    value: '',
    children: [], // elements and strings
    get textContent() {
      return this.children.map((c) => (typeof c === 'string' ? c : c.textContent)).join('');
    },
    set textContent(text) { this.children = [String(text)]; },
    get visible() { return !this.hidden && (parent === null || parent.visible); },
    setAttribute(name, value) { attributes[name] = String(value); },
    addEventListener(type, listener) { listeners.push({ type, listener }); },
    dispatch(type, event = {}) {
      for (const l of listeners) if (l.type === type) l.listener({ type, ...event });
    },
  };
}

// Opens the page. `restored` are values that the browser put back into the
// inputs before the script runs.
function openPage(restored = []) {
  const all = [];
  let current = makeElement('#document', {}, null);
  for (const [token, close, open, rest] of markup.matchAll(/<\/([\w-]+)>|<([\w-]+)([^>]*)>|[^<]+/g)) {
    if (close) {
      assert.equal(close, current.tag, `</${close}> closes <${current.tag}>`);
      current = current.parent;
    } else if (open) {
      const attributes = {};
      for (const [, name, value = ''] of rest.matchAll(/([\w-]+)(?:="([^"]*)")?/g)) attributes[name] = value;
      const element = makeElement(open, attributes, current);
      all.push(element);
      current.children.push(element);
      if (!VOID_TAGS.has(open)) current = element;
    } else {
      current.children.push(token);
    }
  }
  const byId = (id) => {
    const found = all.filter((e) => e.attributes.id === id);
    assert.equal(found.length, 1, `exactly one element has the id ${id}`);
    return found[0];
  };
  const window = makeElement('#window', {}, null);
  // Network, storage and navigation are not in this context, so using them throws.
  const context = vm.createContext({ window, document: { getElementById: byId } });
  restored.forEach((value, i) => { byId(INPUTS[i]).value = value; });
  vm.runInContext(script, context);
  window.dispatch('pageshow', { persisted: false });

  return {
    all,
    byId,
    context,
    window,
    type(id, text) {
      assert.ok(byId(id).visible, `${id} is visible`);
      byId(id).value = text;
      byId(id).dispatch('input');
    },
    fill(...values) { INPUTS.forEach((id, i) => this.type(id, values[i])); },
    message(id) {
      const message = byId(`${id}-message`);
      assert.ok(message.visible);
      assert.equal(message.parent, byId(id).parent, 'the message stands at its input');
      assert.ok(byId(id).attributes['aria-describedby'].split(' ').includes(`${id}-message`));
      return message.textContent;
    },
    rateMessage() {
      assert.ok(byId('minimum-rate-message').visible);
      return byId('minimum-rate-message').textContent;
    },
    // The shown minimum rate, or null if none is shown.
    rate() {
      const output = byId('minimum-rate');
      if (!output.visible) {
        assert.equal(output.textContent, '', 'no old rate is left in the hidden result');
        return null;
      }
      assert.ok(byId('minimum-rate-label').visible);
      assert.equal(byId('minimum-rate-label').textContent, 'Minimum rate');
      assert.match(byId('minimum-rate-result').textContent, /per hour/);
      return output.textContent;
    },
    assertNoMessages() {
      for (const id of INPUTS) assert.equal(this.message(id), '', id);
      assert.equal(this.rateMessage(), '');
    },
  };
}

// --- Calculation ------------------------------------------------------------

// All arguments are in hundredths.
const rateOf = (incomeGoal, costs, weeksOff, weeklyHours) =>
  openPage().context.calculate(weeksOff, weeklyHours, incomeGoal, costs).minimumRate;

test('calculation: 66000 gives 60 with 1100 hours and 66 with 1000 hours', () => {
  assert.equal(rateOf(6000000n, 600000n, 800n, 2500n), '60');
  assert.equal(rateOf(6000000n, 600000n, 1200n, 2500n), '66');
});

test('calculation: a rate that is not whole is rounded up', () => {
  assert.equal(rateOf(6000000n, 610000n, 800n, 2500n), '61');
  assert.equal(rateOf(6000000n, 0n, 800n, 2500n), '55');
});

test('calculation: decimals and very large amounts are exact', () => {
  assert.equal(rateOf(6633n, 0n, 5100n, 110n), '61');
  assert.equal(rateOf(6600n, 0n, 5100n, 110n), '60');
  assert.equal(rateOf(11000000000000000000000001n, 0n, 800n, 2500n), '100000000000000000001');
});

test('calculation: 0 billable hours or a missing amount give no rate and no error', () => {
  assert.equal(rateOf(6000000n, 600000n, 5200n, 2500n), null);
  assert.equal(rateOf(6000000n, 600000n, 800n, 0n), null);
  assert.equal(rateOf(0n, 0n, 5200n, 2500n), null);
  assert.equal(rateOf(null, 600000n, 800n, 2500n), null);
  assert.equal(rateOf(6000000n, null, 800n, 2500n), null);
  assert.equal(openPage().context.calculate(800n, 2500n).minimumRate, null);
});

// --- Page -------------------------------------------------------------------

test('page: the worked example gives 60, and 66 after weeks off is changed to 12', () => {
  const page = openPage();
  page.fill(...EXAMPLE);
  assert.equal(page.rate(), '60');
  page.assertNoMessages();
  page.type('weeks-off', '12');
  assert.equal(page.rate(), '66');
  assert.equal(page.byId('income-goal').value, '60000');
  page.fill('66,33', '0', '51', '1.1');
  assert.equal(page.rate(), '61');
});

test('page: amounts of 0 give a rate of 0 and no message', () => {
  const page = openPage();
  page.fill('0', '0', '8', '25');
  assert.equal(page.rate(), '0');
  page.assertNoMessages();
});

test('page: each empty or non-numeric entry gets a message and no rate', () => {
  const page = openPage();
  for (const id of INPUTS) assert.match(page.message(id), /^Enter your /, `${id} on opening`);
  assert.equal(page.rate(), null);
  for (const id of INPUTS) {
    for (const text of ['', 'abc', '60.000', '60,000', '66.333']) {
      page.fill(...EXAMPLE);
      assert.equal(page.rate(), '60');
      page.type(id, text);
      const examples = AMOUNTS.includes(id) ? '60000 or 66.33' : '8 or 7.5';
      if (text === '') assert.match(page.message(id), /^Enter your /);
      else assert.equal(page.message(id), `Enter a number such as ${examples}.`);
      assert.equal(page.rate(), null, `${id}: "${text}"`);
      assert.equal(page.rateMessage(), '');
    }
  }
});

test('page: an amount below 0 must be 0 or more, and the billable hours stay', () => {
  for (const id of AMOUNTS) {
    for (const text of ['-1', '-0,01']) {
      const page = openPage();
      page.fill(...EXAMPLE);
      page.type(id, text);
      assert.match(page.message(id), /must be 0 or more/);
      assert.equal(page.byId(id).attributes['aria-invalid'], 'true');
      assert.equal(page.rate(), null);
      assert.ok(page.byId('year-hours').visible);
      assert.equal(page.byId('year-hours').textContent, '1100');
    }
  }
});

test('page: 53 weeks off give a message and no rate', () => {
  const page = openPage();
  page.fill('60000', '6000', '53', '25');
  assert.match(page.message('weeks-off'), /\b0 to 52\b/);
  assert.equal(page.rate(), null);
  assert.equal(page.rateMessage(), '');
});

test('page: without billable hours a message stands in place of the rate', () => {
  const page = openPage();
  for (const [weeks, hours] of [['52', '25'], ['8', '0']]) {
    for (const [goal, costs] of [['60000', '6000'], ['0', '0'], ['', 'abc']]) {
      page.fill(goal, costs, weeks, hours);
      assert.equal(page.rateMessage(), NO_HOURS);
      assert.equal(page.rate(), null);
    }
    // The messages at the amounts stay as well.
    assert.notEqual(page.message('income-goal'), '');
    assert.notEqual(page.message('costs'), '');
    page.fill(...EXAMPLE);
    assert.equal(page.rate(), '60');
    page.assertNoMessages();
  }
});

test('page: all inputs are empty after opening again, a reload and the back button', () => {
  const assertEmpty = (page) => {
    for (const id of INPUTS) {
      assert.equal(page.byId(id).value, '');
      assert.equal(page.byId(id).attributes.autocomplete, 'off');
    }
    assert.equal(page.rate(), null);
  };
  const first = openPage();
  first.fill(...EXAMPLE);
  assert.equal(first.rate(), '60');
  assertEmpty(openPage());
  // Reload: the browser put the entries back before or after the script ran.
  assertEmpty(openPage(EXAMPLE));
  const late = openPage();
  INPUTS.forEach((id, i) => { late.byId(id).value = EXAMPLE[i]; });
  late.window.dispatch('pageshow', { persisted: false });
  assertEmpty(late);
  // Back button: the whole page comes back as it was left.
  first.window.dispatch('pageshow', { persisted: true });
  assertEmpty(first);
  assert.doesNotMatch(script, /localStorage|sessionStorage|indexedDB|cookie|location|history|fetch|sendBeacon/);
});

test('page: the notes on tax, costs and currency can be read, and no currency is shown', () => {
  const page = openPage();
  const notes = {
    'income-goal-note': 'Before tax. This page does not calculate tax.',
    'costs-note': 'Business costs only. Private costs such as health insurance and pension belong in the income goal.',
    'currency-note': 'The rate is in the same currency as the amounts you enter.',
  };
  for (const [id, text] of Object.entries(notes)) {
    assert.ok(page.byId(id).visible, id);
    assert.equal(page.byId(id).textContent, text);
  }
  for (const id of AMOUNTS) {
    assert.ok(page.byId(id).attributes['aria-describedby'].split(' ').includes(`${id}-note`));
  }
  assert.doesNotMatch(html.replace(/\$\{/g, '{').replace(/\$\//g, '/'),
    /[$€£¥₹]|&(euro|pound|yen|cent|dollar|curren);|\b(USD|EUR|GBP|CHF|dollars?|euros?|pounds?)\b/i);
});

// There is no browser here, so the layout is checked through its rules. The
// real widths of 360 and 1280 pixels are checked by hand.
test('page: all inputs and the labelled result are together and may shrink', () => {
  const page = openPage();
  page.fill(...EXAMPLE);
  assert.equal(page.rate(), '60');
  for (const id of INPUTS) {
    assert.ok(page.byId(id).visible);
    const label = page.all.find((e) => e.tag === 'label' && e.attributes.for === id);
    assert.ok(label.visible);
    if (AMOUNTS.includes(id)) assert.match(label.textContent, /per year/);
  }
  assert.doesNotMatch(html, /market rate|recommended rate/i);
  assert.match(styles, /\.results \{[^}]*grid-template-columns: minmax\(0, 1fr\);[^}]*min-width: 0;/);
  assert.match(styles, /overflow-wrap: anywhere/);
  for (const [, value] of styles.matchAll(/^\s*(?:width|min-width): ([^;]+);/gm)) {
    assert.ok(['100%', '0'].includes(value), value);
  }
});
