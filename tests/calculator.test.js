'use strict';

// Runs the page's own script against a small document that is built here from
// the page file. Start with: node --test tests/calculator.test.js

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'calculator', 'index.html'), 'utf8');
const script = /<script>([\s\S]*?)<\/script>/.exec(html)[1];
const styles = /<style>([\s\S]*?)<\/style>/.exec(html)[1];

// --- Small document ---------------------------------------------------------

const VOID_TAGS = new Set(['meta', 'link', 'input', 'br', 'hr', 'img']);

class Element {
  constructor(tag, attributes = {}, parent = null) {
    this.tag = tag;
    this.attributes = attributes;
    this.parent = parent;
    this.children = []; // elements and strings
    this.listeners = [];
    this.value = attributes.value ?? '';
  }

  get hidden() { return 'hidden' in this.attributes; }
  set hidden(on) {
    if (on) this.attributes.hidden = '';
    else delete this.attributes.hidden;
  }

  get textContent() {
    return this.children.map((c) => (typeof c === 'string' ? c : c.textContent)).join('');
  }
  set textContent(text) { this.children = [String(text)]; }

  setAttribute(name, value) { this.attributes[name] = String(value); }

  addEventListener(type, listener) { this.listeners.push({ type, listener }); }
  dispatch(type, event = {}) {
    for (const l of this.listeners) if (l.type === type) l.listener({ type, ...event });
  }

  get visible() { return !this.hidden && (this.parent === null || this.parent.visible); }

  *descendants() {
    for (const child of this.children) {
      if (typeof child === 'string') continue;
      yield child;
      yield* child.descendants();
    }
  }
}

function parse(source) {
  const root = new Element('#document');
  const body = source
    .replace(/<!--[\s\S]*?-->|<!DOCTYPE[^>]*>/gi, '')
    .replace(/(<(script|style)>)[\s\S]*?(<\/\2>)/g, '$1$3');
  let current = root;
  for (const [token, close, open, attributeText] of body.matchAll(/<\/([\w-]+)>|<([\w-]+)([^>]*)>|[^<]+/g)) {
    if (close) {
      assert.equal(close, current.tag, `</${close}> closes <${current.tag}>`);
      current = current.parent;
    } else if (open) {
      const attributes = {};
      for (const [, name, value = ''] of attributeText.matchAll(/([\w-]+)(?:="([^"]*)")?/g)) attributes[name] = value;
      const element = new Element(open, attributes, current);
      current.children.push(element);
      if (!VOID_TAGS.has(open)) current = element;
    } else {
      current.children.push(token);
    }
  }
  assert.equal(current, root, 'every tag is closed');
  return root;
}

// Opens the page. `restored` are values that the browser put back into the
// inputs before the script runs.
function openPage({ javascript = true, restored = {} } = {}) {
  const root = parse(html);
  const all = [...root.descendants()];
  const byId = (id) => {
    const found = all.filter((e) => e.attributes.id === id);
    assert.equal(found.length, 1, `exactly one element has the id ${id}`);
    return found[0];
  };
  for (const [id, value] of Object.entries(restored)) byId(id).value = value;

  const window = new Element('#window');
  const forbidden = []; // network, storage and navigation that the script touched
  const context = vm.createContext({ window, document: { getElementById: byId } });
  for (const name of ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'navigator', 'location',
    'history', 'localStorage', 'sessionStorage', 'indexedDB']) {
    const get = () => { forbidden.push(name); throw new Error(`the page used ${name}`); };
    Object.defineProperty(context, name, { get });
    Object.defineProperty(window, name, { get });
  }
  if (javascript) {
    vm.runInContext(script, context);
    window.dispatch('pageshow', { persisted: false });
  }

  return {
    all,
    byId,
    context,
    forbidden,
    window,
    type(id, text) {
      assert.ok(byId(id).visible, `${id} is visible`);
      byId(id).value = text;
      byId(id).dispatch('input');
    },
    enter(weeks, hours) {
      this.type('weeks-off', weeks);
      this.type('weekly-hours', hours);
    },
    message(id) {
      const message = byId(`${id}-message`);
      assert.ok(message.visible);
      assert.equal(message.parent, byId(id).parent, 'the message stands at its input');
      assert.ok(byId(id).attributes['aria-describedby'].split(' ').includes(`${id}-message`));
      return message.textContent;
    },
    // The shown billable hours of a year, or null if none are shown.
    result() {
      const output = byId('year-hours');
      if (!output.visible) {
        assert.equal(output.textContent, '', 'no old number is left in the hidden result');
        return null;
      }
      assert.ok(byId('result-label').visible);
      assert.equal(byId('result-label').textContent, 'Billable hours of a year');
      return output.textContent;
    },
  };
}

// --- Tests, in the order of the checklist of the ticket ----------------------

test('D1 8 weeks off and 25 hours per week give 1100 billable hours of a year', () => {
  const page = openPage();
  page.enter('8', '25');
  assert.equal(page.result(), '1100');
  assert.equal(page.message('weeks-off'), '');
  assert.equal(page.message('weekly-hours'), '');

  const { calculate } = page.context;
  assert.equal(calculate(800n, 2500n).yearHours, '1100');
  assert.equal(calculate(1200n, 2500n).yearHours, '1000');
  assert.equal(calculate(5200n, 2500n).yearHours, '0');

  page.enter('52', '25');
  assert.equal(page.result(), '0');
  // Exact with decimals, and not rounded.
  page.enter('50,9', '1.1');
  assert.equal(page.result(), '1.21');
  page.enter('51.99', '0.01');
  assert.equal(page.result(), '0.0001');
});

test('D2 changing weeks off from 8 to 12 gives 1000 without a reload', () => {
  const page = openPage();
  page.enter('8', '25');
  assert.equal(page.result(), '1100');
  page.type('weeks-off', '12');
  assert.equal(page.result(), '1000');
  assert.equal(page.byId('weekly-hours').value, '25');
  assert.deepEqual(page.forbidden, []);
});

test('D3 weeks off outside 0 to 52 get a message with the range', () => {
  const page = openPage();
  page.type('weekly-hours', '25');
  for (const text of ['53', '-1', '52.01', '-0,01']) {
    page.type('weeks-off', text);
    assert.match(page.message('weeks-off'), /\b0 to 52\b/, text);
    assert.equal(page.message('weekly-hours'), '');
    assert.equal(page.result(), null);
  }
  for (const text of ['0', '52']) {
    page.type('weeks-off', text);
    assert.equal(page.message('weeks-off'), '', text);
  }
});

test('D4 billable hours per week outside 0 to 168 get a message with the range', () => {
  const page = openPage();
  page.type('weeks-off', '0');
  for (const text of ['-1', '169', '168.01']) {
    page.type('weekly-hours', text);
    assert.match(page.message('weekly-hours'), /\b0 to 168\b/, text);
    assert.equal(page.message('weeks-off'), '');
    assert.equal(page.result(), null);
  }
  page.type('weekly-hours', '168');
  assert.equal(page.message('weekly-hours'), '');
  assert.equal(page.message('weeks-off'), '');
  assert.equal(page.result(), '8736');
  page.type('weekly-hours', '0');
  assert.equal(page.message('weekly-hours'), '');
});

test('D5 an empty, non-numeric or out-of-range entry gets a message and no result', () => {
  const page = openPage();
  const cases = {
    'weeks-off': { empty: /enter your weeks off per year/i, tooHigh: '53' },
    'weekly-hours': { empty: /enter your billable hours per week/i, tooHigh: '169' },
  };
  for (const [id, { empty, tooHigh }] of Object.entries(cases)) {
    assert.match(page.message(id), empty, 'the message is there from the opening of the page');
    assert.equal(page.result(), null);
  }
  for (const [id, { empty, tooHigh }] of Object.entries(cases)) {
    const wrong = [['', empty], ['abc', /Enter a number such as 8 or 7\.5/],
      ['60.000', /Enter a number such as 8 or 7\.5/], [tooHigh, /0 to \d+/], ['-1', /0 to \d+/]];
    for (const [text, expected] of wrong) {
      page.enter('8', '25');
      assert.equal(page.result(), '1100');
      page.type(id, text);
      assert.match(page.message(id), expected, `${id}: "${text}"`);
      assert.equal(page.result(), null, `${id}: "${text}"`);
    }
  }
});

test('D6 a changed input updates the result without a network', () => {
  // Every network interface of this page throws and is noted when it is touched.
  const page = openPage();
  page.enter('8', '25');
  assert.equal(page.result(), '1100');
  page.type('weekly-hours', '30');
  assert.equal(page.result(), '1320');
  assert.deepEqual(page.forbidden, []);
  // Nothing is loaded later either.
  for (const element of page.all) {
    assert.equal(element.attributes.src, undefined);
    if (element.attributes.href !== undefined) assert.match(element.attributes.href, /^data:/);
  }
  assert.doesNotMatch(styles, /url\(|@import/);
});

test('D7 both inputs are empty when the page is opened again', () => {
  const assertEmpty = (page) => {
    for (const id of ['weeks-off', 'weekly-hours']) {
      assert.equal(page.byId(id).value, '');
      assert.equal(page.byId(id).attributes.autocomplete, 'off');
      assert.notEqual(page.message(id), '');
    }
    assert.equal(page.result(), null);
    assert.deepEqual(page.forbidden, []);
  };
  const first = openPage();
  first.enter('8', '25');
  assert.equal(first.result(), '1100');
  assertEmpty(openPage());
  // Reload: the browser put the entries back before the script ran.
  assertEmpty(openPage({ restored: { 'weeks-off': '8', 'weekly-hours': '25' } }));
  // Reload: the browser put the entries back after the script ran.
  const late = openPage();
  late.byId('weeks-off').value = '8';
  late.byId('weekly-hours').value = '25';
  late.window.dispatch('pageshow', { persisted: false });
  assertEmpty(late);
  // Back button: the whole page comes back as it was left.
  first.window.dispatch('pageshow', { persisted: true });
  assertEmpty(first);
});

test('D8 the note at the billable hours input says what does not count', () => {
  const page = openPage();
  const note = page.byId('weekly-hours-note');
  assert.ok(note.visible);
  assert.equal(note.parent, page.byId('weekly-hours').parent);
  assert.ok(page.byId('weekly-hours').attributes['aria-describedby'].split(' ').includes('weekly-hours-note'));
  assert.match(note.textContent, /Admin, sales and training do not count/);
  for (const id of ['weeks-off', 'weekly-hours']) {
    assert.ok(page.all.some((e) => e.tag === 'label' && e.attributes.for === id && e.visible), `${id} has a label`);
  }
});

// There is no browser here, so this checks the rules that keep the page within
// its width. The real widths are checked by hand.
test('D9 the layout rules keep the page within 360 and 1280 pixels', () => {
  const viewport = openPage().all.find((e) => e.attributes.name === 'viewport');
  assert.match(viewport.attributes.content, /width=device-width/);

  const mediaStart = styles.indexOf('@media');
  const narrow = styles.slice(0, mediaStart);
  const wide = styles.slice(mediaStart);
  const rule = (css, selector) => {
    const start = css.indexOf(`\n${selector} {`);
    assert.notEqual(start, -1, `there is a rule for ${selector}`);
    return css.slice(start, css.indexOf('}', start));
  };
  assert.match(rule(narrow, '*, *::before, *::after'), /box-sizing: border-box/);
  assert.match(rule(narrow, 'body'), /overflow-wrap: anywhere/);
  assert.match(rule(narrow, 'main'), /\bwidth: 100%/);
  assert.match(rule(narrow, 'input'), /\bwidth: 100%/);
  // One column on a phone, two that may shrink on a computer.
  assert.match(rule(narrow, '.calculator'), /grid-template-columns: minmax\(0, 1fr\);/);
  assert.match(rule(wide, '  .calculator'), /grid-template-columns: minmax\(0, 1fr\) minmax\(0, 1fr\);/);
  const breakpoint = 16 * Number(/^@media \(min-width: (\d+)rem\)/.exec(wide)[1]);
  assert.ok(breakpoint > 360 && breakpoint <= 1280);

  // No fixed widths, no text that cannot wrap, and no scrolling that is only hidden.
  for (const [, property, value] of styles.matchAll(/^\s*(width|min-width): ([^;]+);/gm)) {
    assert.ok(['100%', '0'].includes(value), `${property}: ${value}`);
  }
  assert.doesNotMatch(styles, /nowrap|overflow-x|overflow:|position:|\d+vw/);
  assert.doesNotMatch(html, /\sstyle="|<table|<pre|<img/);
});

test('D10 without JavaScript there is a note and no inputs', () => {
  const inputs = (page) => page.all.filter((e) => e.tag === 'input' && e.visible).length;
  const off = openPage({ javascript: false });
  assert.ok(off.byId('script-note').visible);
  assert.match(off.byId('script-note').textContent, /needs JavaScript/);
  assert.equal(inputs(off), 0);
  assert.match(styles, /\[hidden\] \{\s*display: none !important;/);

  const on = openPage();
  assert.equal(on.byId('script-note').visible, false);
  for (const id of ['weeks-off', 'weekly-hours']) assert.ok(on.byId(id).visible, `${id} is visible`);
});

test('D11 input check: what is a number and what is not', () => {
  const { readHundredths, checkInput } = openPage().context;
  assert.equal(readHundredths('1.1'), 110n);
  assert.equal(readHundredths('1,1'), 110n);
  assert.equal(readHundredths('66.33'), 6633n);
  assert.equal(readHundredths('66,33'), 6633n);
  assert.equal(readHundredths('-1'), -100n);
  for (const text of ['', 'abc', '1e3', '1.234', '60,000', '60.000', '1.', '.5', '-', '+1', '--1', '1 000', '8\n', '0x10']) {
    assert.equal(readHundredths(text), null, JSON.stringify(text));
  }
  for (const field of ['weeksOff', 'weeklyHours']) {
    assert.equal(checkInput(field, '').state, 'empty');
    assert.equal(checkInput(field, 'abc').state, 'not a number');
    assert.equal(checkInput(field, '-1').state, 'out of range');
    assert.equal(checkInput(field, '1,1').state, 'valid');
  }
});
