import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';

const source = readFileSync(new URL('../holiday-class/holiday.js', import.meta.url), 'utf8');

function pageAt(now) {
  const events = [];
  const elements = new Map();
  const element = id => {
    if (!elements.has(id)) elements.set(id, {
      textContent: '', href: '', hidden: false, dataset: {}, handlers: {},
      addEventListener(type, handler) { this.handlers[type] = handler; },
      scrollIntoView() {}
    });
    return elements.get(id);
  };
  const cards = ['Young Starters', 'Young Explorer'].map(name => ({
    dataset: { program: name }, handlers: {}, attrs: {},
    addEventListener(type, handler) { this.handlers[type] = handler; },
    setAttribute(key, value) { this.attrs[key] = value; }
  }));
  const times = ['13.30 WIB', '15.00 WIB', '16.30 WIB'].map(time => ({
    dataset: { time }, handlers: {}, attrs: {},
    addEventListener(type, handler) { this.handlers[type] = handler; },
    setAttribute(key, value) { this.attrs[key] = value; }
  }));
  const faqs = [{ open: false, handlers: {}, addEventListener(type, handler) { this.handlers[type] = handler; } }];
  const gallery = { addEventListener(type, handler) { this.handler = handler; } };
  const announcement = { textContent: '' };
  const announcementLink = { textContent: '' };
  const document = {
    getElementById: element,
    querySelectorAll(selector) { return selector === '[data-program]' ? cards : selector === '[data-time]' ? times : faqs; },
    querySelector(selector) { return selector === '.gallery-image' ? gallery : selector === '.announcement span' ? announcement : announcementLink; }
  };
  class FakeDate extends Date { static now() { return now; } }
  runInNewContext(source, {
    document, Date: FakeDate, Intl, URLSearchParams, encodeURIComponent,
    location: { search: '?utm_source=instagram&utm_campaign=holiday2026' },
    matchMedia: () => ({ matches: true }), setInterval() {},
    window: { gtag(...args) { events.push(args); } }
  });
  return { element, cards, times, faqs, gallery, announcement, events };
}

test('program choice prepares the official WhatsApp message and safe analytics', () => {
  const page = pageAt(Date.parse('2026-12-07T12:00:00+07:00'));
  assert.equal(page.events[0][1], 'holiday_landing_view');
  page.cards[0].handlers.click();
  assert.equal(page.element('selected-program').textContent, 'Young Starters');
  const url = new URL(page.element('reservation-link').href);
  assert.equal(url.hostname, 'wa.me');
  assert.equal(url.pathname, '/6282210884318');
  const message = url.searchParams.get('text');
  assert.match(message, /^HOLIDAY\n/);
  assert.match(message, /Program: Young Starters/);
  assert.match(message, /Batch: Mohon konfirmasi/);
  page.times[2].handlers.click();
  assert.equal(page.element('selected-time').textContent, '16.30 WIB · menunggu konfirmasi');
  assert.match(new URL(page.element('reservation-link').href).searchParams.get('text'), /Jam: 16.30 WIB \(preferensi, mohon konfirmasi\)/);
  assert.ok(page.events.some(([, name]) => name === 'holiday_time_select'));
  assert.doesNotMatch(JSON.stringify(page.events), /Nama ananda|Usia:/);
  page.element('reservation-link').handlers.click();
  assert.ok(page.events.some(([, name]) => name === 'holiday_reservation_click'));
  assert.ok(page.events.some(([, name]) => name === 'holiday_whatsapp_click'));
});

test('countdown stops after Batch 1 starts without claiming Batch 2 availability', () => {
  const before = pageAt(Date.parse('2026-12-14T13:29:30+07:00'));
  assert.equal(before.element('seconds').textContent, '30');
  assert.equal(before.element('countdown').hidden, false);
  const after = pageAt(Date.parse('2026-12-14T13:30:00+07:00'));
  assert.equal(after.element('countdown').hidden, true);
  assert.match(after.element('countdown-caption').textContent, /Tanyakan ketersediaan Batch 2/);
  const expired = pageAt(Date.parse('2026-12-17T13:30:00+07:00'));
  assert.equal(expired.element('countdown').hidden, true);
  assert.match(expired.announcement.textContent, /TELAH DIMULAI/);
});

