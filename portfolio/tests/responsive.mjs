import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer, get } from 'node:http';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright';
import { interfaceCopy } from '../content/interface.ts';
import { homeCopy } from '../content/profile.ts';
import { createDynamicColorRecord } from '../lib/dynamic-colors.ts';

const routes = ['/', '/projects', '/projects/repograde', '/projects/bd-buildcon-bhumi-developers', '/about', '/skills', '/achievements', '/contact', '/resume', '/phase-38-404'];
const base = process.env.MOBILE_URL ?? 'http://127.0.0.1:4382';
const output = process.env.MOBILE_OUTPUT ?? 'artifacts/mobile/verification';
const audit = process.argv.includes('--audit');
const touchSmoke = process.argv.includes('--touch-smoke');
const landscape = process.argv.includes('--landscape');
const detailRoutes = audit ? Object.keys(JSON.parse(await readFile('.next/prerender-manifest.json', 'utf8')).routes)
  .filter(route => /^\/projects\/[\w-]+$/.test(route) && !routes.includes(route)) : [];
const widths = touchSmoke ? [390] : audit ? [320, 360, 375, 390, 412, 430, 599, 600, 768, 839, 840, 844, 1024] : landscape ? [320, 360, 390, 412, 430, 599, 600, 768, 839, 840, 844, 1024] : [320, 360, 390, 412, 430, 599, 600, 768, 839, 840, 1024, 1440, 1920];
const landscapeSweepWidths = [568, 599, 600, 768, 839, 840, 844];
const schemes = audit || touchSmoke ? ['light'] : ['light', 'dark'];
const seeds = audit || touchSmoke ? [null] : [null, ...interfaceCopy.colors.presets.map((preset) => preset.seed)];
const introKey = 'meet-portfolio-intro-seen-v4';
/** After a tap, Safari says that a mouse made the click, and it counts every tap as the first. */
const tapsAsInSafari = () => {
  for (const [{ prototype }, name, answer] of [[PointerEvent, 'pointerType', () => 'mouse'], [UIEvent, 'detail', (count) => Math.min(count, 1)]]) {
    const { get, ...own } = Object.getOwnPropertyDescriptor(prototype, name);
    Object.defineProperty(prototype, name, { ...own, get() { return this.type === 'click' ? answer(get.call(this)) : get.call(this); } });
  }
};
const cases = [];
const axeResults = [];
const failures = [];

function inspectLayout() {
  const viewport = document.documentElement.clientWidth;
  const modal = document.querySelector('dialog:modal, [role=dialog][aria-modal=true]');
  const root = modal ?? document.body;
  const controlsSelector = 'a[href], button, input:not([type=hidden]), textarea, select, summary, [role=button], [role=option], [role=tab], [role=radio]';
  const selector = (element) => `${element.localName}${element.id ? `#${element.id}` : ''}${[...element.classList].map((part) => `.${part}`).join('')}${element.getAttribute('aria-label') ? ` [${element.getAttribute('aria-label')}]` : ''}`;
  const bounds = ({ left, top, width, height }) => [left, top, width, height].map(Math.round);
  const flags = { overflow: [], overlaps: [], small: [], clipped: [], covered: [], overlays: [] };
  const controls = [];
  const managedBounds = (element) => {
    // A tile cuts off its own form. What stands on the form has to be inside. In a row that scrolls, whole tiles are outside.
    const parent = element.parentElement?.closest(element.matches('.tile-art, .tile-form') ? '.tile' : element.matches('[data-cuts] :is([data-form], [data-form] *, :has(> [data-form])):not([data-carousel] *)') ? '[data-cuts]' : '[data-scroll-region], [data-decoration], .hero, .tools-panel, footer [data-stage]');
    if (!parent) return null;
    const style = getComputedStyle(parent);
    const rect = parent.getBoundingClientRect();
    return rect.left >= -1 && rect.right <= viewport + 1 && /^(clip|hidden|auto|scroll)$/.test(style.overflowX) ? parent : null;
  };

  // A link that lies over its whole tile is as large as the tile.
  const target = (element, rect) => {
    const over = getComputedStyle(element, '::after');
    const covers = over.content === '""' && over.position === 'absolute' && [over.top, over.right, over.bottom, over.left].every((side) => side === '0px');
    return covers && getComputedStyle(element).position === 'static' && element.offsetParent ? element.offsetParent.getBoundingClientRect() : rect;
  };

  for (const element of root.querySelectorAll('*')) {
    if (element.closest('.sr-only, .visually-hidden, [inert], [hidden]') || !element.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true })) continue;
    if (element.closest('svg') && element.localName !== 'svg') continue;
    const rect = element.getBoundingClientRect();
    if (!rect.width || !rect.height) continue;
    // Only for screen readers, such as the label of a button that shows its icon on small screens.
    if (rect.width <= 1 && rect.height <= 1) continue;
    if (element.parentElement.getBoundingClientRect().width <= 1) continue;
    const style = getComputedStyle(element);
    const managed = managedBounds(element);
    if (rect.left < -1 || rect.right > viewport + 1) {
      flags.overflow.push({ element: selector(element), bounds: bounds(rect), within: managed ? selector(managed) : null });
    }
    if (['sticky', 'fixed'].includes(style.position)) flags.overlays.push({ element: selector(element), position: style.position, bounds: bounds(rect) });
    if (element.matches(controlsSelector) && !element.closest('[aria-hidden=true]') && !element.matches('.skip-link, input[type=radio], input[type=checkbox]')) {
      const size = target(element, rect);
      if (size.width < 43.5 || size.height < 43.5) flags.small.push({ element: selector(element), bounds: bounds(rect) });
      const clip = managed?.getBoundingClientRect();
      const visible = clip ? {
        left: Math.max(rect.left, clip.left), right: Math.min(rect.right, clip.right),
        top: Math.max(rect.top, clip.top), bottom: Math.min(rect.bottom, clip.bottom),
      } : rect;
      controls.push({ element, rect, visible, fixed: element.closest('[data-fixed-ui], [class=toast-region]') });
    }
    if (element.hasAttribute('data-intentional-truncation') || element.closest('[aria-hidden=true], [data-decoration]')) continue;
    const text = [...element.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
    if (text.length && element.clientWidth && /^(clip|hidden)$/.test(style.overflowX) && (element.scrollWidth > element.clientWidth + 1 || element.scrollHeight > element.clientHeight + 1)) {
      flags.clipped.push({ element: selector(element), text: text.map((node) => node.textContent.trim()).join(' ').slice(0, 120) });
    }
  }

  for (const [index, first] of controls.entries()) {
    for (const second of controls.slice(index + 1)) {
      if (first.element.contains(second.element) || second.element.contains(first.element) || first.fixed !== second.fixed) continue;
      const { visible: a } = first;
      const { visible: b } = second;
      if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) {
        flags.overlaps.push({ first: selector(first.element), second: selector(second.element), bounds: [bounds(first.rect), bounds(second.rect)] });
      }
    }
  }
  for (const card of root.querySelectorAll('.project-card')) {
    const picture = card.querySelector('.project-media')?.getBoundingClientRect();
    const title = card.querySelector('h3')?.getBoundingClientRect();
    if (picture?.width && title && Math.min(picture.right, title.right) - Math.max(picture.left, title.left) > 1 && Math.min(picture.bottom, title.bottom) - Math.max(picture.top, title.top) > 1) flags.covered.push(card.querySelector('h3').textContent);
  }
  // The color a page opens with: its title is on the first screen, on Home also the buttons (not while a phone's keyboard is open), and its words stand beside or below the form, not on it.
  const opening = document.querySelector('main .stage, main .hero');
  const last = opening?.querySelector(viewport >= 600 || innerHeight >= 480 ? '.hero-actions' : 'h1') ?? opening?.querySelector('h1');
  const bar = [...document.querySelectorAll('nav[data-fixed-ui]')].find((element) => element.offsetWidth > viewport / 2);
  if (last && last.getBoundingClientRect().bottom + scrollY > (bar?.getBoundingClientRect().top ?? innerHeight)) flags.covered.push(`${last.textContent} (below the first screen)`);
  // On Home the name is there twice, once on the color and once on the form. Together they look like one.
  const [name, copy] = ['.hero-name', '.poster-copy'].map((selector) => opening?.querySelector(selector)?.getBoundingClientRect());
  if (copy && Math.hypot(name.left - copy.left, name.top - copy.top) > .5) flags.covered.push(`the name is ${(copy.left - name.left).toFixed(1)}px and ${(copy.top - name.top).toFixed(1)}px beside itself`);
  const place = scrollY;
  const words = document.createTreeWalker(opening ?? document.createElement('p'), NodeFilter.SHOW_TEXT);
  while (words.nextNode()) {
    const range = document.createRange();
    range.selectNodeContents(words.currentNode);
    if (!words.currentNode.data.trim() || words.currentNode.parentElement.closest('form, a, button, .stage-ground, .hero-name, .hero-art-frame')) continue;
    // Only what is on the screen can be asked for.
    if (range.getBoundingClientRect().bottom > innerHeight) words.currentNode.parentElement.scrollIntoView({ block: 'center', behavior: 'instant' });
    for (const { left, right, top, bottom } of range.getClientRects()) {
      if ([left + 1, (left + right) / 2, right - 1].some((x) => [top + (bottom - top) / 4, bottom - (bottom - top) / 4].some((y) => document.elementsFromPoint(x, y).some((element) => element.matches('.stage-form, .poster-form'))))) flags.covered.push(`${words.currentNode.data.slice(0, 40)} (on the form)`);
    }
  }
  if (scrollY !== place) scrollTo({ top: place, behavior: 'instant' });
  return { viewport, scrollWidth: document.scrollingElement.scrollWidth, ...flags };
}

function record(result) {
  cases.push(result);
  const issues = [
    result.scrollWidth > result.viewport ? `horizontal scroll ${result.scrollWidth} > ${result.viewport}` : '',
    ...result.overflow.filter((item) => !item.within).map((item) => `overflow ${item.element}`),
    ...result.overlaps.map((item) => `overlap ${item.first} / ${item.second}`),
    ...result.small.map((item) => `target ${item.element} (${item.bounds.slice(2).join('×')})`),
    ...result.clipped.map((item) => `clipped ${item.element}`),
    ...result.covered.map((title) => `words covered: ${title}`),
  ].filter(Boolean);
  if (issues.length) failures.push(`${result.route} ${result.width}px ${result.scheme} ${result.seed ?? 'Default'}: ${issues.join(', ')}`);
}

async function capture(page, route, width, scheme, seed, screenshot) {
  await page.locator('[data-route-ready=true]').waitFor({ state: 'attached' });
  if (screenshot) {
    await page.evaluate(async () => {
      const images = [...document.images].map((image) => {
        image.loading = 'eager';
        return image.decode().catch(() => {});
      });
      await Promise.race([Promise.all(images), new Promise((resolve) => setTimeout(resolve, 10_000))]);
    });
  }
  const geometry = await page.evaluate(inspectLayout);
  record({ route, width, scheme, seed, ...geometry });
  if (screenshot) {
    const name = route === '/' ? 'home' : route.slice(1).replaceAll('/', '-');
    await page.screenshot({ path: `${output}/${name}-${width}.png`, fullPage: true, animations: 'disabled' });
    await page.evaluate(async () => {
      window.scrollTo(0, document.scrollingElement.scrollHeight);
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      window.scrollTo(0, document.scrollingElement.scrollHeight);
    });
    const footerClear = await page.evaluate(() => {
      const bar = [...document.querySelectorAll('[data-fixed-ui]')].find((element) => element.offsetWidth);
      return !bar || [...document.querySelectorAll('.site-footer :is(a, button)')].every((control) => control.getBoundingClientRect().bottom <= bar.getBoundingClientRect().top);
    });
    if (!footerClear) failures.push(`${route} ${width}px: fixed navigation covers the final footer action`);
  }
}

async function verifyOverlayStates(page) {
  await page.goto(base);
  const actions = await page.locator('.hero-actions').evaluate(group => [...group.children].map(child => {
    const { width, height, top } = child.getBoundingClientRect();
    return { width, height, top };
  }));
  assert(actions.every(action => action.height >= 48 && action.width >= 48));
  assert.equal(actions.length, 3);
  assert(actions.every(action => action.top === actions[0].top), 'the three buttons are in one row');
  const client = await page.context().newCDPSession(page);
  const tab = page.getByRole('navigation', { name: 'Mobile Navigation' }).getByRole('link', { name: 'Projects' });
  const tabBox = await tab.boundingBox();
  const touchPoint = { x: tabBox.x + tabBox.width / 2, y: tabBox.y + tabBox.height / 2 };
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [touchPoint] });
  await tab.locator('xpath=self::*[@data-highlighted="true"]').waitFor();
  assert.equal(await tab.locator('svg').getAttribute('fill'), 'currentColor');
  assert.equal(new URL(page.url()).pathname, '/');
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForURL(base + '/projects');
  await page.goto(base);
  await page.getByRole('button', { name: 'More navigation and settings' }).click();
  const more = page.getByRole('dialog', { name: 'More Navigation & Tools' });
  await more.waitFor();
  await more.getByRole('button', { name: interfaceCopy.colors.label }).click();
  const colorWindow = page.getByRole('dialog', { name: interfaceCopy.colors.title });
  await colorWindow.waitFor();
  await capture(page, '/colors', 390, 'light', null, false);
  await page.keyboard.press('Escape');
  await colorWindow.waitFor({ state: 'hidden' });
  await page.getByRole('button', { name: 'More navigation and settings' }).click();
  await more.getByRole('button', { name: /shortcuts/i }).click();
  await page.getByRole('dialog', { name: 'Keyboard Shortcuts' }).waitFor();
  await capture(page, '/shortcuts', 390, 'light', null, false);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /search/i }).first().click();
  const search = page.getByRole('combobox');
  await search.fill('react');
  await page.setViewportSize({ width: 390, height: 420 });
  assert(await search.evaluate((input) => input === document.activeElement && input.getBoundingClientRect().bottom <= visualViewport.height));
  await capture(page, '/search-reduced-height', 390, 'light', null, false);
  await page.goto(base + '/projects');
  await page.getByRole('button', { name: 'Filters' }).click();
  const filters = page.getByRole('dialog', { name: 'Filters' });
  await filters.waitFor();
  await capture(page, '/projects-filter-sheet', 390, 'light', null, false);
  await filters.getByRole('button', { name: 'Developer tools' }).click();
  await filters.getByRole('button', { name: /show [1-9]\d* results/i }).click();
  await page.getByRole('button', { name: /filters.*1/i }).waitFor();
  await page.getByRole('button', { name: /filters.*1/i }).click();
  const handle = await filters.locator('[data-filter-drag-handle]').boundingBox();
  const drag = { x: handle.x + handle.width / 2, y: handle.y + handle.height / 2 };
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [drag] });
  await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: drag.x, y: drag.y + 100 }] });
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await filters.waitFor({ state: 'hidden' });
  await page.getByRole('button', { name: /quick preview of repograde/i }).click();
  await page.getByRole('dialog').waitFor();
  await capture(page, '/projects-preview', 390, 'light', null, false);
  await page.keyboard.press('Escape');
  const project = page.getByRole('link', { name: 'RepoGrade' }).first();
  await project.scrollIntoViewIfNeeded();
  const projectBox = await project.boundingBox();
  const scrollStart = { x: projectBox.x + projectBox.width / 2, y: projectBox.y + projectBox.height / 2 };
  const listUrl = page.url();
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [scrollStart] });
  for (const distance of [24, 60, 100]) {
    await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: scrollStart.x, y: scrollStart.y - distance }] });
  }
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  assert.equal(page.url(), listUrl);
  // A fresh visit isolates a plain tap from native momentum and fling cancellation.
  await page.goto(listUrl);
  await project.tap();
  await page.waitForURL(url => url.pathname === '/projects/repograde', { waitUntil: 'commit' });
  await page.goto(base + '/contact');
  const field = page.locator('textarea');
  await field.fill('Keyboard reflow check');
  await field.scrollIntoViewIfNeeded();
  assert(await field.evaluate((input) => input.getBoundingClientRect().bottom <= visualViewport.height));
  await capture(page, '/contact-reduced-height', 390, 'light', null, false);
  await page.goto(base + '/achievements');
  const heatmap = page.getByRole('region', { name: 'Contribution calendar' });
  await heatmap.scrollIntoViewIfNeeded();
  // The whole year is on the screen: nothing to scroll sideways.
  await page.waitForFunction(() => {
    const region = document.querySelector('[data-heatmap]');
    return region?.querySelector('path') && region.scrollWidth <= region.clientWidth;
  });
  assert(await heatmap.isVisible());
  await page.getByRole('button', { name: 'More navigation and settings' }).click();
  await more.getByRole('link', { name: /^skills/i }).click();
  await page.waitForURL(base + '/skills');
  await more.waitFor({ state: 'hidden' });
  await page.goto(base + '/skills');
  const skill = page.locator('#skill-groups button').first();
  await skill.focus();
  await page.keyboard.press('Enter');
  await page.getByRole('dialog').waitFor();
  await capture(page, '/skill-sheet', 390, 'light', null, false);
  await page.keyboard.press('Escape');
  assert(await skill.evaluate((button) => button === document.activeElement));
  const skillSearch = page.getByRole('searchbox', { name: 'Search skills or projects' });
  await skillSearch.fill('PostgreSQL');
  await page.getByRole('button', { name: /^Filters/ }).click();
  const skillsFilters = page.getByRole('dialog', { name: 'Filters' });
  await skillsFilters.getByRole('button', { name: 'Databases', exact: true }).click();
  await skillsFilters.getByRole('button', { name: /show [1-9]\d* results/i }).click();
  const databaseCategory = page.locator('#skills-section-databases');
  const postgres = databaseCategory.getByRole('button', { name: /^PostgreSQL/ });
  await postgres.focus();
  await page.keyboard.press('Enter');
  await page.getByRole('dialog').waitFor();
  await page.keyboard.press('Escape');
  assert(await postgres.evaluate((button) => button === document.activeElement));
  await skillSearch.fill('no-such-skill-12345');
  const skillGroups = page.locator('#skill-groups > section:not([hidden])');
  await page.getByRole('heading', { name: 'No matching skills.' }).waitFor();
  assert.equal(await skillGroups.count(), 0);
  await page.locator('#skill-groups').getByRole('button', { name: 'Clear filters' }).click();
  await page.waitForFunction(() => document.querySelectorAll('#skill-groups > section:not([hidden])').length > 1);
}

async function verifyShortcutSwitchFocus(page) {
  await page.goto(base);
  await page.locator('[data-route-ready=true]').waitFor({ state: 'attached' });
  await page.keyboard.press('?');
  const dialog = page.getByRole('dialog', { name: 'Keyboard Shortcuts' });
  await dialog.waitFor();
  const toggle = dialog.getByRole('checkbox', { name: 'Enable single-character keyboard shortcuts' });
  for (let i = 0; i < 8 && !await toggle.evaluate((node) => node === document.activeElement); i++) await page.keyboard.press('Tab');
  const visual = await toggle.evaluate((input) => {
    const track = input.nextElementSibling;
    const style = getComputedStyle(track);
    const background = getComputedStyle(input.closest('dialog')).backgroundColor;
    const luminance = (rgb) => {
      const channels = rgb.match(/[\d.]+/g).slice(0, 3).map(Number).map((v) => v / 255).map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
    };
    const values = [luminance(style.outlineColor), luminance(background)].sort((a, b) => b - a);
    return { focused: input === document.activeElement, style: style.outlineStyle, width: parseFloat(style.outlineWidth), contrast: (values[0] + 0.05) / (values[1] + 0.05) };
  });
  assert(visual.focused && visual.style !== 'none' && visual.width >= 2 && visual.contrast >= 3, JSON.stringify(visual));
  await page.keyboard.press('Escape');
}

async function verifyContainedSkills(page) {
  await page.goto(base + '/skills');
  const sections = page.locator('#skill-groups > section');
  for (let i = 0; i < await sections.count(); i++) {
    const section = sections.nth(i);
    await section.scrollIntoViewIfNeeded();
    const overlaps = await section.evaluate((root) => {
      const buttons = [...root.querySelectorAll('button')].map((button) => button.getBoundingClientRect());
      return buttons.some((first, index) => buttons.slice(index + 1).some((second) =>
        Math.min(first.right, second.right) - Math.max(first.left, second.left) > 1 &&
        Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top) > 1));
    });
    assert.equal(overlaps, false, `overlapping controls in skill section ${i}`);
  }
  const craft = page.locator('section[aria-labelledby="samples-heading"]');
  await craft.scrollIntoViewIfNeeded();
  const toggle = craft.getByRole('button', { name: /^Show/ });
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
  const tabs = craft.getByRole('tab');
  await tabs.first().focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await tabs.nth(1).getAttribute('aria-selected'), 'true');
  const roadmap = page.locator('section[aria-labelledby="roadmap-heading"]');
  await roadmap.scrollIntoViewIfNeeded();
  assert(await roadmap.getByRole('heading', { name: 'Learning roadmap' }).isVisible());
}

async function verifyBrowserZoom() {
  const extension = resolve(output, 'zoom-extension');
  await mkdir(extension, { recursive: true });
  await writeFile(resolve(extension, 'manifest.json'), JSON.stringify({
    manifest_version: 3, name: 'Local browser zoom verification', version: '1.0',
    permissions: ['tabs'], background: { service_worker: 'worker.js' },
  }));
  await writeFile(resolve(extension, 'worker.js'), 'chrome.runtime.onInstalled.addListener(() => {});');
  const context = await chromium.launchPersistentContext('', {
    channel: 'chromium', timeout: 20000, viewport: { width: 1024, height: 800 }, colorScheme: 'light', reducedMotion: 'reduce',
    args: ['--headless=new', `--disable-extensions-except=${extension}`, `--load-extension=${extension}`],
  });
  try {
    const worker = context.serviceWorkers()[0] ?? await context.waitForEvent('serviceworker', { timeout: 10000 });
    const page = await context.newPage();
    await page.goto(base);
    const zoom = await worker.evaluate(async (url) => {
      const [tab] = await chrome.tabs.query({ url: `${url}/*` });
      await chrome.tabs.setZoom(tab.id, 2);
      return chrome.tabs.getZoom(tab.id);
    }, base);
    assert.equal(zoom, 2);
    for (const route of routes) {
      await page.goto(base + route);
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.evaluate(() => innerWidth), 512);
      await capture(page, route, '200% zoom', 'light', null, false);
    }
  } finally {
    await context.close();
  }
  console.log('Browser zoom 200% completed');
}

async function verifyDesktopNavigation() {
  const context = await browser.newContext({ viewport: { width: 1024, height: 820 } });
  try {
    await context.addInitScript((key) => sessionStorage.setItem(key, 'true'), introKey);
    const page = await context.newPage();
    await page.goto(base);
    await page.locator('[data-route-ready=true]').waitFor({ state: 'attached' });
    await page.locator('.site-header').getByRole('link', { name: 'Projects' }).click();
    await page.waitForURL(base + '/projects');
    await page.getByRole('heading', { name: 'Projects.' }).waitFor();
    await page.locator('main a[href="/projects/repograde"]').first().click();
    await page.waitForURL(base + '/projects/repograde');
    await page.getByRole('heading', { name: 'RepoGrade', exact: true }).waitFor();
    await page.goBack();
    await page.getByRole('heading', { name: 'Projects.' }).waitFor();
  } finally {
    await context.close();
  }
  console.log('Browser zoom 200% completed');
}

/** From 840px all six destinations are in the rail. From 1320px it opens wider, stays so for the next visit, and nothing on the way loses its place. */
async function verifyWideRail() {
  const open = async (path, options) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
    await context.addInitScript((key) => {
      sessionStorage.setItem(key, 'true');
      window.shifts = [];
      new PerformanceObserver((list) => window.shifts.push(...list.getEntries().filter(({ hadRecentInput }) => !hadRecentInput).map(({ value }) => value))).observe({ type: 'layout-shift', buffered: true });
    }, introKey);
    const page = await context.newPage();
    await page.goto(base + path, { waitUntil: 'load' });
    await page.locator('[data-route-ready=true]').waitFor({ state: 'attached' });
    return page;
  };
  const railOf = (page) => page.getByRole('navigation', { name: 'Main navigation' });
  const look = (page) => railOf(page).evaluate((rail) => ({
    width: rail.offsetWidth,
    hidden: rail.scrollHeight - rail.clientHeight,
    page: document.querySelector('.page-surface').getBoundingClientRect().left,
    icons: [...rail.querySelectorAll('a svg')].map((icon) => { const { left, top, width, height } = icon.getBoundingClientRect(); return `${Math.round(left + width / 2)} ${Math.round(top + height / 2)}`; }),
    cut: [...rail.querySelectorAll('[data-label]')].filter((label) => label.getBoundingClientRect().right > rail.getBoundingClientRect().right).map((label) => label.textContent),
  }));
  const rest = (page) => page.waitForFunction(() => !document.querySelector('.site-header, .page-surface').getAnimations({ subtree: true }).some(({ timeline }) => timeline === document.timeline));

  const still = await open('/projects', { reducedMotion: 'reduce' });
  for (const [width, height, button] of [[840, 360, false], [844, 390, false], [1024, 768, false], [1319, 700, false], [1320, 700, true], [1920, 1080, true]]) {
    await still.setViewportSize({ width, height });
    const rail = await look(still);
    assert.equal(await railOf(still).getByRole('link').count(), 6);
    assert(rail.width === 96 && rail.hidden <= 0 && !rail.cut.length && rail.page >= 96, `${width}x${height}: ${JSON.stringify(rail)}`);
    assert.equal(await railOf(still).getByRole('button').isVisible(), button, `${width}px: the button`);
  }
  // Every page has room beside the open one.
  await railOf(still).getByRole('button', { name: 'Expand navigation' }).click();
  for (const route of routes) {
    await still.goto(base + route, { waitUntil: 'load' });
    for (const width of [1320, 1440, 1600]) {
      await still.setViewportSize({ width, height: 900 });
      assert.equal((await look(still)).width, 220, route);
      await capture(still, route, width, 'rail open', null);
    }
  }
  await still.context().close();

  const page = await open('/about');
  const text = page.getByRole('heading', { name: 'How I build' });
  await text.evaluate((heading) => window.scrollTo({ top: heading.getBoundingClientRect().top + scrollY - 40, behavior: 'instant' }));
  await rest(page);
  const [narrow, top] = [await look(page), (await text.boundingBox()).y];
  await railOf(page).getByRole('button', { name: 'Expand navigation' }).click();
  await rest(page);
  const wide = await look(page);
  assert.deepEqual([wide.width, wide.page, wide.cut, wide.icons], [220, 220, [], narrow.icons], 'the icons keep their place');
  assert(Math.abs((await text.boundingBox()).y - top) <= 2, `the text that is read moved from ${top} to ${(await text.boundingBox()).y}`);
  // It is there from the first frame of the next visit.
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(600);
  assert.deepEqual([(await look(page)).width, await page.evaluate(() => window.shifts)], [220, []]);
  // The keyboard, and quick presses.
  const button = railOf(page).getByRole('button');
  await button.focus();
  assert.equal(await button.getAttribute('aria-label'), 'Collapse navigation');
  await page.keyboard.press('Shift+Tab');
  // The logo is at the top of the page. A page that still scrolls there closes the tooltip.
  await page.waitForFunction(() => scrollY === 0);
  await rest(page);
  await page.keyboard.press('Tab');
  const tip = await page.locator('.m3-tooltip:popover-open').boundingBox();
  const next = await railOf(page).getByRole('link').first().boundingBox();
  assert(tip.y + tip.height <= next.y, 'the tooltip leaves the first destination free');
  for (let press = 0; press < 5; press += 1) await page.keyboard.press('Enter');
  await rest(page);
  assert.deepEqual([(await look(page)).width, await button.getAttribute('aria-label'), await page.evaluate(() => localStorage.getItem('portfolio-rail'))], [96, 'Expand navigation', null]);
  await page.context().close();
  console.log('The wide rail checked');
}

/** "Back" shows the same part of a page at the same height, although sections that nobody has seen yet only have a guessed height. */
async function verifyWayBack() {
  await Promise.all([[390, 844], [768, 1024], [1440, 900]].map(async ([width, height]) => {
    const touch = width < 840;
    const context = await browser.newContext({ viewport: { width, height }, isMobile: touch, hasTouch: touch });
    try {
      await context.addInitScript((key) => sessionStorage.setItem(key, 'true'), introKey);
      const page = await context.newPage();
      // The heading closest to the middle of the screen, by its number, and how far down it is.
      const heading = (known) => page.evaluate((known) => {
        const tops = Array.from(document.querySelectorAll('main :is(h2, h3):not(dialog *)'), (element) => element.getClientRects().length ? element.getBoundingClientRect().top : Infinity);
        const away = tops.map((top) => Math.abs(top - innerHeight / 2));
        const index = known ?? away.indexOf(Math.min(...away));
        return [index, Math.round(tops[index])];
      }, known);
      for (const path of ['/', '/projects', '/achievements']) {
        await page.goto(base + path, { waitUntil: 'load' });
        await page.locator('[data-route-ready=true]').waitFor({ state: 'attached' });
        for (const share of [0.6, 0.95]) {
          for (let pass = 0; pass < 2; pass += 1) {
            await page.evaluate((share) => scrollTo({ top: share * (document.documentElement.scrollHeight - innerHeight), behavior: 'instant' }), share);
            await page.waitForTimeout(300);
          }
          await page.waitForTimeout(700);
          const [index, before] = await heading();
          for (let round = 1; round < 3; round += 1) {
            await page.evaluate(() => dispatchEvent(new CustomEvent('portfolio:route-request', { detail: '/about', cancelable: true })));
            await page.waitForURL(base + '/about');
            await page.getByRole('heading', { name: 'About Meet.' }).waitFor();
            await page.waitForTimeout(300);
            await page.goBack();
            await page.waitForFunction((path) => location.pathname === path && !document.documentElement.dataset.routeTransition, path);
            await page.waitForTimeout(500);
            const [, after] = await heading(index);
            if (Math.abs(after - before) > 2) failures.push(`Back to ${path} at ${width}px, ${share * 100}% down, round ${round}: ${after - before}px off`);
          }
        }
      }
    } finally {
      await context.close();
    }
  }));
  console.log('The way back completed');
}

/** The form on the color a page opens with: it leans toward the mouse and turns into another one. What is on it stays still. */
async function verifyStageForm(page, box, name) {
  const read = () => box.evaluate((el) => {
    const [shape, still] = el.children;
    const { translate, clipPath } = getComputedStyle(shape);
    const { x, y } = still.getBoundingClientRect();
    return { lean: translate === 'none' ? [0, 0] : translate.split(' ').map(parseFloat), clipPath, still: [x, y].map(Math.round) };
  });
  // Not the turn that follows the scrolling, which never ends.
  const atRest = async () => {
    await page.waitForFunction((el) => el.firstElementChild.getAnimations().every(({ timeline, playState }) => timeline !== document.timeline || playState === 'finished'), await box.elementHandle());
    return read();
  };
  const { x, y, width, height } = await box.boundingBox();
  const rest = await atRest();
  await page.mouse.move(x + width * .6, y + height * .5);
  await page.mouse.move(x + width * .7, y + height * .5, { steps: 3 });
  const over = await atRest();
  assert.ok(over.lean[0] > 3 && over.lean[0] <= 12, `${name} leans toward the mouse, ${over.lean}`);
  assert.notEqual(over.clipPath, rest.clipPath, `${name} turns into another form under the mouse`);
  assert.deepEqual(over.still, rest.still, `${name}: what is on the form stays still`);
  await page.mouse.move(2, 2);
  await page.waitForFunction(([el, clipPath]) => getComputedStyle(el.firstElementChild).clipPath === clipPath, [await box.elementHandle(), rest.clipPath]);
  assert.deepEqual(await atRest(), { ...rest, lean: [0, 0] }, `${name} comes back`);
}

/** Each page opens with a form of its own. It arrives as the form of the page before, answers a finger, and stays as it is for whoever wants no motion. */
async function verifyStages() {
  const forms = { projects: 'cookie9', skills: 'diamond', achievements: 'sunny', about: 'clover4', contact: 'cookie12' };
  await Promise.all([[1440, 900, false], [390, 844, false], [1440, 900, true]].map(async ([width, height, still]) => {
    const touch = width < 840;
    const context = await browser.newContext({ viewport: { width, height }, isMobile: touch, hasTouch: touch, reducedMotion: still ? 'reduce' : 'no-preference' });
    try {
      if (touch) await context.addInitScript(tapsAsInSafari);
      await context.addInitScript((key) => {
        sessionStorage.setItem(key, 'true');
        window.shifts = [];
        new PerformanceObserver((list) => window.shifts.push(...list.getEntries().filter(({ hadRecentInput }) => !hadRecentInput).map(({ value }) => value))).observe({ type: 'layout-shift', buffered: true });
        window.changes = 0;
        const { animate } = Element.prototype;
        Element.prototype.animate = function (frames, options) {
          if (frames.clipPath && this.matches('.stage-form')) window.changes += 1;
          return animate.call(this, frames, options);
        };
      }, introKey);
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', ({ message }) => errors.push(message));
      const form = page.locator('.stage-form');
      // How often the form has turned into another one since the last question, however quick it was.
      const changes = () => page.evaluate(() => { const { changes } = window; window.changes = 0; return changes; });
      const own = (name) => page.waitForFunction((name) => {
        const el = document.querySelector('.stage-form');
        return el && getComputedStyle(el).clipPath === `url("#form-${name}")` && !el.getAnimations().some(({ timeline }) => timeline === document.timeline);
      }, forms[name]);
      const visit = async (name) => {
        if (touch) await page.waitForFunction((path) => !dispatchEvent(new CustomEvent('portfolio:route-request', { detail: path, cancelable: true })), `/${name}`);
        else await page.locator(`.site-header a[href="/${name}"]`).first().click();
        await page.locator(`.stage[data-stage="${name}"]`).waitFor();
      };
      await page.goto(`${base}/projects`, { waitUntil: 'load' });
      await page.locator('[data-route-ready=true]').waitFor({ state: 'attached' });
      assert.equal(await changes(), 0, 'the first page has its own form from the start');
      await own('projects');
      for (const name of ['skills', 'achievements']) {
        await visit(name);
        assert.equal(await changes(), still ? 0 : 1, `${name} at ${width}px ${still ? 'has its own form at once' : 'arrives as the form before'}`);
        await own(name);
      }
      await page.goBack();
      await page.locator('.stage[data-stage="skills"]').waitFor();
      await own('skills');
      // Nobody waits for a form: the next page comes while it still turns.
      for (const name of ['about', 'contact', 'projects', 'about']) await visit(name);
      await own('about');
      await page.goto(`${base}/projects`, { waitUntil: 'load' });
      await page.locator('[data-route-ready=true]').waitFor({ state: 'attached' });
      const box = await page.locator('.stage-art').boundingBox();
      const at = [box.x + box.width * .4, box.y + box.height * .5];
      if (touch) {
        await page.touchscreen.tap(...at);
        assert.ok(await changes(), 'a tap turns the form');
        await own('projects');
        for (let tap = 0; tap < 6; tap += 1) await page.touchscreen.tap(...at);
        await own('projects');
      } else {
        await page.mouse.move(...at);
        await page.mouse.move(at[0] + 12, at[1], { steps: 3 });
        assert.equal(await changes(), still ? 0 : 1, still ? 'without motion the mouse changes nothing' : 'the mouse turns the form');
        await page.mouse.move(at[0], height - 4);
        await own('projects');
        for (let pass = 0; pass < 6; pass += 1) { await page.mouse.move(...at); await page.mouse.move(at[0] + 9, at[1]); await page.mouse.move(at[0], height - 4); }
        await own('projects');
        // The page scrolls below a mouse that lies still.
        await changes();
        await page.mouse.wheel(0, 0);
        await page.evaluate(() => scrollTo({ top: 300, behavior: 'instant' }));
        await page.waitForTimeout(120);
        assert.equal(await changes(), 0, 'scrolling alone turns no form into another one');
        const turned = await form.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).b);
        assert.equal(turned > 0.3, !still, `the form ${still ? 'does not turn' : 'turns'} with the scrolling, ${turned}`);
      }
      assert.deepEqual(errors, []);
      const shift = await page.evaluate(() => window.shifts.reduce((sum, value) => sum + value, 0));
      assert.equal(shift, 0, `nothing shifts at ${width}px, ${shift}`);
    } finally {
      await context.close();
    }
  }));
  console.log('The color every page opens with completed');
}

/** Home opens with a poster. Its form never rests, unless somebody stops it or wants no motion. The widgets below it lead on, and one of them is a clock. */
async function verifyHome() {
  const { stopLabel, moveLabel } = homeCopy.illustration;
  const arrive = async (page) => {
    await page.locator('[data-route-ready=true]').waitFor({ state: 'attached' });
    await page.locator('.hero-art-frame').waitFor({ state: 'attached' });
  };
  const visit = async (width, height, options, work) => {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: width < 840, hasTouch: width < 840, ...options });
    try {
      if (width < 840) await context.addInitScript(tapsAsInSafari);
      await context.addInitScript((key) => sessionStorage.setItem(key, 'true'), introKey);
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', ({ message }) => errors.push(message));
      await work(page);
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  };
  const poster = (page) => page.evaluate(() => {
    const form = document.querySelector('.poster-form');
    return {
      outline: getComputedStyle(form).clipPath,
      turns: form.getAnimations().some(({ animationName, playState }) => animationName === 'poster-turn' && playState === 'running'),
    };
  });
  const moves = (page) => page.locator('.hero-art-frame[data-moving]').waitFor({ state: 'attached' });
  const changed = (page, outline) => page.waitForFunction((outline) => getComputedStyle(document.querySelector('.poster-form')).clipPath !== outline, outline);

  await Promise.all([
    ...[[1440, 900], [390, 844]].map(([width, height]) => visit(width, height, {}, async (page) => {
      const touch = width < 840;
      const press = (control) => touch ? control.tap() : control.click();
      await page.goto(base, { waitUntil: 'load' });
      await arrive(page);
      await moves(page);
      assert.ok((await poster(page)).turns, `the form turns by itself at ${width}px`);
      await press(page.getByRole('button', { name: stopLabel }));
      await page.waitForFunction(() => document.querySelector('.poster-form').getAnimations().every(({ playState }) => playState !== 'running'));
      // It still answers a press.
      const { x, y, width: wide, height: tall } = await page.locator('.hero-art-frame').boundingBox();
      const at = [x + wide * .45, y + tall * .45];
      const { outline } = await poster(page);
      await (touch ? page.touchscreen.tap(...at) : page.mouse.click(...at));
      await changed(page, outline);
      assert.equal((await poster(page)).turns, false, `the button stops it at ${width}px`);

      const links = page.locator('.widgets a');
      const pages = await links.evaluateAll((all) => all.map((link) => link.getAttribute('href')));
      assert.equal(new Set(pages).size, 5);
      for (const href of touch ? [] : pages) {
        const [path, id] = href.split('#');
        assert.ok(!id || (await (await fetch(base + path)).text()).includes(`id="${id}"`), `${href} exists`);
      }
      for (let index = 0; !touch && index < pages.length; index += 1) {
        const form = links.nth(index).locator('[data-change]');
        if (!await form.count()) continue;
        const own = await form.evaluate((element) => getComputedStyle(element).clipPath);
        await links.nth(index).hover();
        await page.waitForFunction(([element, own]) => getComputedStyle(element).clipPath !== own, [await form.elementHandle(), own]);
        await page.mouse.move(2, 2);
        await page.waitForFunction(([element, own]) => getComputedStyle(element).clipPath === own, [await form.elementHandle(), own]);
      }

      await press(page.locator('.widgets a[href="/projects"]'));
      await page.waitForURL(`${base}/projects`);
      await page.locator('.stage[data-stage="projects"]').waitFor();
      await page.goBack();
      await arrive(page);
      const go = page.getByRole('button', { name: moveLabel });
      await go.waitFor();
      assert.equal((await poster(page)).turns, false, `who has stopped it finds it stopped at ${width}px`);
      await press(go);
      await moves(page);
      assert.ok((await poster(page)).turns, `it goes on at ${width}px`);
    })),
    visit(768, 1024, { reducedMotion: 'reduce' }, async (page) => {
      await page.goto(base, { waitUntil: 'load' });
      await arrive(page);
      const { outline } = await poster(page);
      const { x, y, width, height } = await page.locator('.hero-art-frame').boundingBox();
      await page.touchscreen.tap(x + width * .45, y + height * .45);
      assert.deepEqual(await poster(page), { outline, turns: false }, 'without motion the form stands still');
      assert.equal(await page.getByRole('button', { name: stopLabel }).count(), 0, 'and there is nothing to stop');
      // Small, low, tall and nearly square windows, a zoomed page and half a screen: words and buttons are on the first screen, and the two names are one.
      for (const [width, height] of [[320, 568], [375, 553], [667, 375], [700, 690], [768, 830], [823, 514], [840, 900], [960, 970], [1024, 1366], [1280, 640], [2560, 1300]]) {
        await page.setViewportSize({ width, height });
        await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
        assert.deepEqual((await page.evaluate(inspectLayout)).covered, [], `the poster at ${width}×${height}px`);
      }
    }),
    visit(1024, 768, { timezoneId: 'America/New_York' }, async (page) => {
      // Two minutes to midnight in India, where the owner of the page is.
      await page.clock.install({ time: new Date('2026-12-25T18:28:10Z') });
      await page.goto(base, { waitUntil: 'load' });
      await arrive(page);
      await moves(page);
      const { outline } = await poster(page);
      await page.clock.fastForward(6_000);
      await changed(page, outline);
      await page.locator('.widgets').scrollIntoViewIfNeeded();
      await page.locator('.clock-dial[data-running]').waitFor({ state: 'attached' });
      const read = () => page.evaluate(() => [document.querySelector('.clock-digits').textContent, ...[...document.querySelectorAll('[data-hand]')].map((hand) => parseFloat(hand.style.rotate))]);
      assert.deepEqual(await read(), ['11:58 PM', 359, 348]);
      await page.clock.fastForward(120_000);
      await page.waitForFunction(() => document.querySelector('.clock-digits').textContent !== '11:58 PM');
      assert.deepEqual(await read(), ['12:00 AM', 360, 360], 'the hands go on, not all the way back');
    }),
  ]);
  console.log('Home (poster, widgets, clock) checked');
}

async function verifyOfflineFallback() {
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    await context.setOffline(true);
    await assert.rejects(page.goto(base + '/'));
    await context.setOffline(false);
    await page.goto(base + '/');
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload();
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    await context.setOffline(true);
    const cached = await page.goto(base + '/');
    assert.equal(cached.status(), 200);
    await page.goto(base + '/projects/wanderstay');
    await page.getByRole('heading', { name: 'You’re offline' }).waitFor();
    assert.equal(await page.getByRole('link', { name: 'Try again' }).count(), 1);
    assert.equal(await page.getByRole('link', { name: 'Home' }).getAttribute('href'), '/');
    assert.equal(await page.getByRole('link', { name: 'Projects' }).getAttribute('href'), '/projects');
    await verifyStageForm(page, page.locator('.art'), 'the offline form');
    await context.setOffline(false);
    await page.goto(base + '/phase-38-404');
    await page.locator('[data-route-ready="true"]').waitFor({ state: 'attached' });
    await page.locator('.stage-form[data-pointer-effect]').waitFor();
    await verifyStageForm(page, page.locator('.stage-art'), 'the 404 form');
    // Below a page, too, it is what the server sent: nothing in the navigation is marked, and React does not build it again.
    const errors = [];
    page.on('pageerror', ({ message }) => errors.push(message));
    for (const route of ['/projects', '/about', '/skills', '/achievements', '/contact', '/resume']) {
      await page.goto(`${base}${route}/phase-38-404`);
      await page.locator('[data-route-ready="true"]').waitFor({ state: 'attached' });
      const marked = await page.locator('[data-nav-item]:is([aria-current], [data-highlighted])').count();
      assert.deepEqual([marked, errors], [0, []], `a wrong address below ${route}`);
    }
  } finally { await context.close(); }
}

/** No message leaves the browser: every request to the form's address is answered here. */
async function verifyContactForm() {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  try {
    await context.addInitScript((key) => sessionStorage.setItem(key, 'true'), introKey);
    const sent = [];
    let answer = { status: 503, json: { success: false } };
    let release;
    await context.route('**/api/contact', async (route) => {
      sent.push(route.request().postDataJSON());
      await new Promise((resolve) => { release = resolve; });
      await route.fulfill(answer);
    });
    const page = await context.newPage();
    await page.goto(base + '/contact');
    const form = page.locator('form');
    const button = form.locator('button[type="submit"]');
    const done = page.getByRole('heading', { name: 'Message Sent Directly!' });
    const outline = () => button.evaluate(async (el) => {
      await Promise.all(el.getAnimations().map((animation) => animation.finished));
      const shape = el.querySelector('[data-form]');
      await Promise.all(shape.getAnimations().map((animation) => animation.finished.catch(() => {})));
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      return getComputedStyle(shape).clipPath;
    });
    const height = () => form.evaluate((el) => el.getBoundingClientRect().height);
    const send = async (count) => {
      await button.click();
      const box = await button.boundingBox();
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
      await page.locator('form button[type="submit"][aria-disabled="true"]').waitFor();
      while (sent.length < count) await page.waitForTimeout(20);
      assert.match(await outline(), /form-circle/, 'the form is a circle while it sends');
      assert.equal(sent.length, count, 'a second press sends nothing');
      assert.equal(await done.count(), 0, 'no success before the answer');
      release();
    };
    // The longest hint has three lines here, its error one.
    await form.getByRole('button', { name: 'Feedback on RepoGrade' }).click();
    await form.locator('[name="subject"]').fill('');
    const before = await height();
    await button.click();
    assert.equal(await height(), before, 'errors do not move the form');
    assert.deepEqual(await form.locator('[aria-invalid="true"]').evaluateAll((fields) => fields.map(({ name }) => name)), ['name', 'subject', 'email', 'message']);
    for (const name of ['name', 'subject', 'email']) assert.match(await form.locator(`[name="${name}"]`).evaluate((el) => document.getElementById(el.getAttribute('aria-describedby')).textContent), /^Enter /, `${name}: its error`);
    assert.equal(sent.length, 0, 'an empty form is not sent');
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('name')), 'name');
    const values = { name: 'Test Person', email: 'test@example.com', subject: 'Mocked test', message: 'This never leaves the browser.' };
    for (const [name, value] of Object.entries(values)) await form.locator(`[name="${name}"]`).fill(value);

    await send(1);
    await form.getByRole('alert').filter({ hasText: 'currently unavailable' }).waitFor();
    for (const [name, value] of Object.entries(values)) assert.equal(await form.locator(`[name="${name}"]`).inputValue(), value);
    assert.match(await outline(), /form-cookie12/, 'after a failure it has its own form again');
    assert.equal(await button.locator('.m3-loading').isVisible(), false);
    // A 200 that does not say it worked is not a success either.
    answer = { status: 200, json: { success: false } };
    await send(2);
    await form.getByRole('alert').filter({ hasText: 'could not be sent' }).waitFor();
    assert.equal(await done.count(), 0);

    // The result starts where the button is, in its size.
    await form.evaluate((el) => {
      const from = el.querySelector('button[type="submit"]').parentElement.getBoundingClientRect();
      new MutationObserver((_, observer) => {
        const art = el.querySelector('span:has(> .shape-morph)')?.getBoundingClientRect();
        if (!art) return;
        observer.disconnect();
        window.jump = [art.left + art.width / 2 - from.left - from.width / 2, art.top - from.top, art.width - from.height].map((px) => Math.abs(Math.round(px)));
      }).observe(el, { childList: true });
    });
    answer = { status: 200, json: { success: true } };
    await send(3);
    await done.waitFor();
    for (const [name, value] of Object.entries(values)) assert.equal(sent[2][name], value);
    assert.deepEqual(await page.evaluate(() => window.jump), [0, 0, 0], 'the indicator becomes the result without a jump');

    // The first field gets the focus back, with reduced motion too. A phone keyboard then makes the page shorter.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await form.getByRole('button', { name: 'Send Another Message' }).click();
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('name')), 'name');
    const place = () => form.locator('[name="message"]').evaluate((el) => Math.round(el.getBoundingClientRect().top + scrollY));
    await form.locator('[name="message"]').tap();
    const settled = [await place(), await height()];
    await page.setViewportSize({ width: 390, height: 480 });
    await form.locator('[name="message"]').pressSequentially('Typed');
    assert.deepEqual([await place(), await height()], settled, 'the keyboard moves nothing');
    // The field is tall. The browser keeps the line in view that is being typed.
    const field = await form.locator('[name="message"]').boundingBox();
    assert.ok(field.y >= 0 && field.y + 60 <= 480, `the typed line stays visible, field at ${field.y}`);
  } finally { await context.close(); }
}

/** The form is one sentence with blanks. Whatever is written in them, nothing moves, touches or leaves the panel. */
async function verifyContactSentence() {
  const geometry = () => {
    const wrong = [], box = (element) => element.getBoundingClientRect(), panel = box(document.querySelector('.stage'));
    const words = (element) => { const range = document.createRange(); range.selectNodeContents(element); return [...range.getClientRects()].filter(({ width }) => width > 2); };
    const form = document.querySelector('.stage form');
    const topics = [...form.querySelectorAll('button[aria-pressed]')], blanks = [...form.querySelectorAll('input:not([aria-hidden])')], send = form.querySelector('button[type="submit"]'), link = form.querySelector('a[href^="mailto:"]');
    for (const element of [...topics, ...blanks, send, link, form.querySelector('textarea')]) {
      const { left, right, width, height } = box(element), name = element.getAttribute('aria-label') ?? element.name ?? element.textContent;
      if (left < panel.left + 2 || right > panel.right - 8) wrong.push(`${name || 'Send'} leaves the panel`);
      if (width < 48 || height < (element === link ? 40 : 48)) wrong.push(`${name || 'Send'} is ${width} by ${height}`);
    }
    const overlaps = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
    const names = topics.map((topic) => words(topic.lastElementChild)[0]);
    names.forEach((name, index) => { if (names[index + 1] && overlaps({ ...name.toJSON(), right: name.right + 4 }, names[index + 1])) wrong.push(`the names of topic ${index + 1} and the next touch`); });
    for (const blank of blanks) {
      const [before, , end] = blank.parentElement.parentElement.children, own = box(blank);
      if ([...words(before), ...words(end)].some((rect) => overlaps(rect, own))) wrong.push(`${blank.name} covers its sentence`);
      if (Math.abs(box(end).top + box(end).height / 2 - own.top - own.height / 2) > 4) wrong.push(`the full stop after ${blank.name} is on another line`);
      if (Number.parseFloat(getComputedStyle(blank).fontSize) < 16) wrong.push(`${blank.name} is too small to read`);
    }
    if (words(link).some((rect) => overlaps(rect, box(send)))) wrong.push('Send covers the link beside it');
    // The large form is about round. The title and the topics stay beside it.
    const art = box(document.querySelector('.stage-art')), [x, y, radius] = [art.left + art.width / 2, art.top + art.height / 2, art.width * .49];
    for (const rect of [...words(document.querySelector('.stage h1')), ...topics.map((topic) => box(topic.firstElementChild)), ...names]) {
      if (Math.hypot(Math.max(rect.left - x, 0, x - rect.right), Math.max(rect.top - y, 0, y - rect.bottom)) < radius) wrong.push(`the large form touches ${Math.round(rect.left)},${Math.round(rect.top)}`);
    }
    if (document.documentElement.scrollWidth > document.documentElement.clientWidth) wrong.push('the page can be scrolled sideways');
    return { wrong, height: Math.round(box(form).height) };
  };
  const sizes = [[320, 568], [360, 740], [379, 800], [390, 844], [599, 900], [600, 900], [768, 1024], [844, 390], [935, 800], [936, 800], [1024, 768], [1366, 768], [1920, 1080]];
  const texts = { short: ['Jo', 'AI', 'a@b.co'], usual: ['Priya Sharma', 'a design system', 'priya.sharma@example.com'], long: ['Maximilian Alexander von Hohenstein', 'WWWWWWWWWW MMMMMMMMMM distributed systems', 'maximilian.alexander.hohenstein@subdomain.example-company.com'] };
  await Promise.all([0, 1, 2].map(async (worker) => {
    const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
    try {
      await context.addInitScript((key) => sessionStorage.setItem(key, 'true'), introKey);
      const page = await context.newPage();
      for (const [width, height] of sizes.filter((_, index) => index % 3 === worker)) {
        await page.setViewportSize({ width, height });
        await page.goto(base + '/contact', { waitUntil: 'load' });
        await page.locator('[data-route-ready=true]').waitFor({ state: 'attached' });
        await page.evaluate(() => document.fonts.ready);
        const empty = await page.evaluate(geometry);
        const wrong = [...empty.wrong];
        for (const [kind, values] of Object.entries(texts)) {
          for (const [index, name] of ['name', 'subject', 'email'].entries()) await page.locator(`form [name="${name}"]`).fill(values[index]);
          const now = await page.evaluate(geometry);
          wrong.push(...now.wrong.map((text) => `${kind}: ${text}`));
          if (now.height !== empty.height) wrong.push(`${kind}: the form is ${now.height} high, empty ${empty.height}`);
          if (kind === 'usual') for (const name of ['name', 'subject', 'email']) if (await page.locator(`form [name="${name}"]`).evaluate((element) => element.scrollWidth > element.clientWidth + 1)) wrong.push(`${name} does not show all of its words`);
        }
        if (wrong.length) failures.push(`Contact sentence at ${width}x${height}: ${[...new Set(wrong)].join(', ')}`);
      }
    } finally { await context.close(); }
  }));

  // A topic writes its words, another one replaces them, and what somebody typed stays. The message goes out under the longer subject.
  const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  try {
    await context.addInitScript((key) => sessionStorage.setItem(key, 'true'), introKey);
    const sent = [];
    await context.route('**/api/contact', async (route) => { sent.push(route.request().postDataJSON().subject); await route.fulfill({ status: 503, json: { success: false } }); });
    const page = await context.newPage();
    await page.goto(base + '/contact?topic=internship');
    const form = page.locator('form'), subject = form.locator('[name="subject"]'), send = form.locator('button[type="submit"]');
    const says = (text) => page.waitForFunction((text) => document.querySelector('form [name="subject"]').value === text, text);
    await says('an internship');
    await form.getByRole('button', { name: 'Tech Chat / Coffee' }).click();
    await says('tech over coffee');
    for (const [name, value] of [['name', 'Test Person'], ['email', 'test@example.com'], ['message', 'This never leaves the browser.']]) await form.locator(`[name="${name}"]`).fill(value);
    await send.click();
    await form.getByRole('alert').waitFor();
    await subject.fill('a map of quiet places');
    await form.getByRole('button', { name: 'Feedback on MeetOS' }).click();
    assert.equal(await subject.inputValue(), 'a map of quiet places', 'a topic does not replace what somebody typed');
    await send.click();
    while (sent.length < 2) await page.waitForTimeout(20);
    assert.deepEqual(sent, ['Informal Tech Chat & Discussion', 'a map of quiet places']);
    // The form that sends turns under the mouse, and back.
    const shape = send.locator('[data-form]');
    await page.mouse.move(4, 4);
    await page.waitForFunction(() => document.querySelector('form button[type="submit"] [data-form]').dataset.form === 'cookie12');
    await send.hover({ position: { x: 90, y: 90 } });
    await send.hover({ position: { x: 120, y: 120 } });
    await page.waitForFunction(() => document.querySelector('form button[type="submit"] [data-form]').dataset.form === 'softBurst');
    await motionEnds(shape);
    assert.match(await shape.evaluate((element) => getComputedStyle(element).clipPath), /form-softBurst/);
  } finally { await context.close(); }
  console.log('The sentence of the contact form checked');
}

async function verifyNavigationRail() {
  const context = await browser.newContext({ viewport: { width: 600, height: 650 }, hasTouch: true, isMobile: true });
  try {
    await context.addInitScript(key => sessionStorage.setItem(key, 'true'), introKey);
    const page = await context.newPage();
    await page.goto(base);
    const nav = page.getByRole('navigation', { name: 'Mobile Navigation' });
    for (const width of [600, 768, 839]) {
      await page.setViewportSize({ width, height: 650 });
      const rail = await nav.boundingBox();
      assert(rail && rail.height > rail.width && rail.width >= 64);
      assert((await page.locator('main').boundingBox()).x >= rail.x + rail.width - 1);
    }
    await nav.getByRole('button', { name: 'More navigation and settings' }).tap();
    const more = page.getByRole('dialog', { name: 'More Navigation & Tools' });
    await more.waitFor();
    await page.keyboard.press('Escape');
    await more.waitFor({ state: 'hidden' });
    // A page chosen there gives the vibration that is switched on, and gets the focus once the sheet is gone.
    await page.evaluate(() => {
      localStorage.setItem('portfolio-haptic-enabled', 'true');
      window.vibrations = 0;
      Object.defineProperty(navigator, 'vibrate', { value: () => { window.vibrations += 1; return true; }, configurable: true });
    });
    await nav.getByRole('button', { name: 'More navigation and settings' }).tap();
    await more.waitFor();
    await motionEnds(more);
    const pressed = await page.evaluate(() => window.vibrations);
    await more.getByRole('link', { name: 'Skills' }).tap();
    await page.waitForURL(base + '/skills');
    await page.waitForFunction(() => document.activeElement?.matches('main h1') && !document.querySelector('dialog[open]'));
    assert.equal(await page.evaluate(() => window.vibrations) - pressed, 1, 'A chosen page vibrates once');
    await nav.getByRole('link', { name: 'Projects' }).tap();
    await page.waitForURL(base + '/projects');
    await page.setViewportSize({ width: 840, height: 650 });
    await nav.waitFor({ state: 'hidden' });
    assert.equal(await nav.isVisible(), false);
    await page.setViewportSize({ width: 599, height: 360 });
    await nav.waitFor({ state: 'visible' });
    const bar = await nav.boundingBox();
    assert(bar && bar.height <= 58 && bar.width > bar.height);
    for (const target of await nav.getByRole('link').all()) assert((await target.boundingBox()).height >= 48);
  } finally { await context.close(); }
}

async function verifyIntroLayout(seed, scheme, width) {
  // The loader ends by itself after about 1.9 seconds. On a busy computer that can come before the button is pressed: then once more.
  for (let visit = 1; !await skipIntro(seed, scheme, width); visit += 1) assert.ok(visit < 5, 'The loader ended by itself each time');
  console.log(`Intro ${width} ${scheme} ${seed ?? 'Default'} checked`);
}

/** One visit. False when the loader was gone before its button was pressed. */
async function skipIntro(seed, scheme, width) {
  const context = await browser.newContext({
    viewport: { width, height: width < 768 ? 640 : 820 },
    isMobile: width < 1024, hasTouch: width < 1024,
    deviceScaleFactor: 1, colorScheme: scheme,
  });
  const palette = seed ? { ...createDynamicColorRecord(seed), mode: 'seed' } : { mode: 'default' };
  try {
    await context.addInitScript(({ palette, scheme }) => {
      localStorage.setItem('portfolio-color-palette', JSON.stringify(palette));
      localStorage.setItem('portfolio-theme', scheme);
    }, { palette, scheme });
    const page = await context.newPage();
    await page.goto(base, { waitUntil: 'commit' });
    const skip = page.getByRole('button', { name: 'Skip intro' });
    await skip.waitFor({ state: 'visible' });
    const geometry = await skip.evaluate(button => {
      const rect = button.getBoundingClientRect();
      const viewport = window.visualViewport;
      const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
      const root = document.documentElement;
      button.addEventListener('click', () => { window.introSkipped = true; });
      return {
        x: rect.x + rect.width / 2, y: rect.y + rect.height / 2,
        ended: !root.dataset.introPending || Boolean(root.dataset.introExiting),
        fits: rect.left >= viewport.offsetLeft && rect.top >= viewport.offsetTop &&
          rect.right <= viewport.offsetLeft + viewport.width && rect.bottom <= viewport.offsetTop + viewport.height,
        targetSize: rect.width >= 44 && rect.height >= 44,
        unoccluded: button.contains(hit),
        theme: root.dataset.theme,
        palette: root.dataset.colorPalette,
        seed: root.dataset.colorSeed,
      };
    });
    if (geometry.ended) return false;
    assert.ok(geometry.fits && geometry.targetSize && geometry.unoccluded, JSON.stringify(geometry));
    assert.equal(geometry.theme, scheme);
    assert.equal(geometry.palette, palette.mode);
    if (seed) assert.equal(geometry.seed, seed);
    if (width < 1024) await page.touchscreen.tap(geometry.x, geometry.y);
    else await page.mouse.click(geometry.x, geometry.y);
    await page.locator('#portfolio-intro').waitFor({ state: 'hidden' });
    return await page.evaluate(() => Boolean(window.introSkipped));
  } finally { await context.close(); }
}

function inspectPlatformPanelContrast() {
  const parseColor = (str) => {
    if (!str || str === 'none' || str === 'transparent') return [0, 0, 0, 0];
    let m = str.match(/rgba?\(([^)]+)\)/i);
    if (m) {
      const parts = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
      return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0, parts[3] ?? 1];
    }
    m = str.match(/color\(\s*srgb\s+([\d.eE+-]+)\s+([\d.eE+-]+)\s+([\d.eE+-]+)(?:\s*\/\s*([\d.eE+-]+))?\s*\)/i);
    if (m) {
      return [
        Math.min(255, Math.max(0, Number(m[1]) * 255)),
        Math.min(255, Math.max(0, Number(m[2]) * 255)),
        Math.min(255, Math.max(0, Number(m[3]) * 255)),
        m[4] !== undefined ? Number(m[4]) : 1,
      ];
    }
    const ctx = (window.__contrastCanvasCtx ??= document.createElement('canvas').getContext('2d'));
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = '#000000';
    ctx.fillStyle = str;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2], d[3] / 255];
  };
  const compositeOver = (fg, bg) => {
    const a = fg[3];
    if (a >= 0.999) return [fg[0], fg[1], fg[2], 1];
    if (a <= 0.001) return bg;
    const outA = a + bg[3] * (1 - a);
    if (outA <= 0.001) return [0, 0, 0, 0];
    return [
      (fg[0] * a + bg[0] * bg[3] * (1 - a)) / outA,
      (fg[1] * a + bg[1] * bg[3] * (1 - a)) / outA,
      (fg[2] * a + bg[2] * bg[3] * (1 - a)) / outA,
      outA,
    ];
  };
  const luminance = ([r, g, b]) => {
    const ch = [r, g, b].map((v) => {
      const s = v / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  };
  const contrastRatio = (c1, c2) => {
    const l1 = luminance(c1);
    const l2 = luminance(c2);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };
  const hex = (rgba) => '#' + rgba.slice(0, 3).map((n) => Math.round(n).toString(16).padStart(2, '0')).join('');
  const selectorOf = (el) => `${el.localName}${typeof el.className === 'string' ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 3).map((c) => `.${c}`).join('') : ''}`;
  const bodyBg = parseColor(getComputedStyle(document.body).backgroundColor);
  const rootBg = bodyBg[3] > 0.5 ? bodyBg : parseColor(getComputedStyle(document.documentElement).backgroundColor);

  const getEffectiveBgAtPoint = (targetEl, x, y, excludeSelf = false) => {
    const panel = targetEl.closest('[data-platform-scheme]') || document.body;
    const candidates = [document.documentElement, document.body];
    const anc = [];
    for (let cur = panel; cur && cur !== document.body; cur = cur.parentElement) anc.push(cur);
    candidates.push(...anc.reverse());
    const hitting = [];
    for (const el of [panel, ...panel.querySelectorAll('*')]) {
      if (el.closest('.sr-only, .visually-hidden, [hidden]')) continue;
      if (excludeSelf && (el === targetEl || targetEl.contains(el))) continue;
      if (!excludeSelf && targetEl !== el && targetEl.contains(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      if (x >= r.left - 0.5 && x <= r.right + 0.5 && y >= r.top - 0.5 && y <= r.bottom + 0.5) hitting.push(el);
    }
    const targetZ = (() => {
      for (let cur = targetEl; cur && cur !== panel; cur = cur.parentElement) {
        const z = getComputedStyle(cur).zIndex;
        if (z !== 'auto' && !Number.isNaN(Number(z))) return Number(z);
      }
      return 0;
    })();
    const ordered = [...new Set([...candidates, ...hitting])].filter((el) => {
      if (el === targetEl) return !excludeSelf;
      if (el.contains(targetEl)) return true;
      const st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0) return false;
      const z = st.zIndex !== 'auto' && !Number.isNaN(Number(st.zIndex)) ? Number(st.zIndex) : 0;
      if (z > targetZ) return false;
      if (z === targetZ) return Boolean(targetEl.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING);
      return true;
    });
    ordered.sort((a, b) => {
      if (a.contains(b)) return -1;
      if (b.contains(a)) return 1;
      const na = getComputedStyle(a).zIndex !== 'auto' ? Number(getComputedStyle(a).zIndex) : 0;
      const nb = getComputedStyle(b).zIndex !== 'auto' ? Number(getComputedStyle(b).zIndex) : 0;
      if (na !== nb) return na - nb;
      return (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1;
    });
    let bg = [...rootBg];
    for (const el of ordered) {
      const st = getComputedStyle(el);
      const c = parseColor(el.matches('[data-year] li path') ? st.fill : st.backgroundColor);
      const op = Number(st.opacity);
      if (c[3] > 0 && op > 0) bg = compositeOver([c[0], c[1], c[2], c[3] * op], bg);
    }
    return bg;
  };

  const issues = [];
  for (const panel of document.querySelectorAll('[data-platform-scheme]')) {
    const scheme = panel.getAttribute('data-platform-scheme');
    const walker = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (!node.textContent || !node.textContent.trim()) continue;
      const el = node.parentElement;
      if (!el || el.closest('.sr-only, .visually-hidden, [hidden], svg')) continue;
      const st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const rect = range.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) continue;
      const fgRaw = parseColor(st.color);
      const fg = [fgRaw[0], fgRaw[1], fgRaw[2], fgRaw[3] * Number(st.opacity)];
      const fontSize = parseFloat(st.fontSize);
      const fontWeight = parseFloat(st.fontWeight) || 400;
      const minRatio = (fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700)) ? 3.0 : 4.5;
      const y = rect.top + rect.height * 0.5;
      for (const x of [rect.left + Math.min(4, rect.width * 0.2), rect.left + rect.width * 0.5, rect.right - Math.min(4, rect.width * 0.2)]) {
        const bg = getEffectiveBgAtPoint(el, x, y, false);
        const effFg = compositeOver(fg, bg);
        const ratio = contrastRatio(effFg, bg);
        if (ratio < minRatio) {
          issues.push(`${scheme} text ${selectorOf(el)} "${node.textContent.trim().slice(0, 30)}": ${hex(effFg)} on ${hex(bg)} = ${ratio.toFixed(2)} < ${minRatio}`);
          break;
        }
      }
    }
    for (const svg of panel.querySelectorAll('svg')) {
      if (svg.closest('.sr-only, .visually-hidden') || svg.matches('[role="img"], [data-year] svg')) continue;
      const rect = svg.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) continue;
      const st = getComputedStyle(svg);
      const fgRaw = parseColor(st.color);
      const bg = getEffectiveBgAtPoint(svg, rect.left + rect.width / 2, rect.top + rect.height / 2, true);
      const effFg = compositeOver([fgRaw[0], fgRaw[1], fgRaw[2], fgRaw[3] * Number(st.opacity)], bg);
      const ratio = contrastRatio(effFg, bg);
      if (ratio < 3.0) issues.push(`${scheme} icon ${selectorOf(svg.parentElement)}: ${hex(effFg)} on ${hex(bg)} = ${ratio.toFixed(2)} < 3.0`);
    }
    // A day without contributions is only a small dot.
    for (const p of panel.querySelectorAll('[data-heatmap] path:not([data-level="0"])')) {
      const ratio = contrastRatio(parseColor(getComputedStyle(p).stroke), parseColor(getComputedStyle(p.closest('[data-year]')).backgroundColor));
      if (ratio < 3.0) issues.push(`${scheme} calendar level ${p.dataset.level}: ${ratio.toFixed(2)} < 3.0`);
    }
  }
  return issues;
}

async function verifyPlatformContrast() {
  const paletteChoices = [null, ...interfaceCopy.colors.presets.map((preset) => preset.seed)];
  for (const seed of paletteChoices) {
    const palette = seed ? { ...createDynamicColorRecord(seed), mode: 'seed' } : { mode: 'default' };
    for (const scheme of ['light', 'dark']) {
      for (const vp of [{ name: 'mobile', width: 390, height: 820, isMobile: true, hasTouch: true }, { name: 'desktop', width: 1280, height: 900, isMobile: false, hasTouch: false }]) {
        const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile, hasTouch: vp.hasTouch, colorScheme: scheme });
        try {
          await context.addInitScript(({ palette, scheme, introKey }) => {
            localStorage.setItem('portfolio-color-palette', JSON.stringify(palette));
            localStorage.setItem('portfolio-theme', scheme);
            sessionStorage.setItem(introKey, 'true');
          }, { palette, scheme, introKey });
          const page = await context.newPage();
          await page.goto(base + '/achievements', { waitUntil: 'domcontentloaded' });
          await page.locator('[data-leetcode]').waitFor({ state: 'attached' });
          await page.evaluate(() => document.fonts.ready);
          const checkState = async (label) => {
            const issues = await page.evaluate(inspectPlatformPanelContrast);
            for (const issue of issues) failures.push(`Platform contrast ${vp.name} ${scheme} ${seed ?? 'Default'} (${label}): ${issue}`);
          };
          await checkState('initial-paint');
          await page.waitForTimeout(400);
          const heatmapRegion = page.locator('[data-heatmap]');
          if (await heatmapRegion.count()) {
            await heatmapRegion.scrollIntoViewIfNeeded();
            await page.locator('[data-heatmap] path').first().waitFor({ state: 'attached' });
          }
          await checkState('settled');
          if (vp.name === 'desktop') {
            for (const [label, loc] of [
              ['hover-recent-link-0', '#achievement-coding .m3-list a >> nth=0'],
              ['hover-github-repo-0', '[data-platform-scheme="github"] li a >> nth=0'],
            ]) {
              const el = page.locator(loc);
              if (await el.count()) {
                await el.scrollIntoViewIfNeeded();
                await el.hover();
                await page.waitForTimeout(200);
                await checkState(label);
              }
            }
            // axe cannot see that the travelling indicator is clipped, so let it arrive first.
            await page.waitForFunction(() => !document.querySelector('[data-moving]'));
            const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
            if (axe.violations.length) failures.push(`Platform axe ${vp.name} ${scheme} ${seed ?? 'Default'}: ${axe.violations.map((v) => `${v.id} ${v.nodes.map((n) => n.target).join(' ')}`).join(', ')}`);
          }
        } finally { await context.close(); }
      }
    }
  }
  console.log('Platform contrast checks across all palettes and themes completed');
}

/** Filters quicker than the cards can travel: what is shown, counted and left in the page must be right. */
async function verifyProjectFiltering() {
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion });
    try {
      await context.addInitScript((key) => sessionStorage.setItem(key, 'true'), introKey);
      const page = await context.newPage();
      await page.goto(base + '/projects', { waitUntil: 'load' });
      await page.locator('[data-route-ready=true]').waitFor({ state: 'attached' });
      const chips = page.getByRole('search').locator('[role=group]').getByRole('button');
      const moving = () => page.evaluate(() => document.getAnimations().filter(({ id }) => id === 'item-motion').length);
      const look = () => page.evaluate(() => ({
        shown: document.querySelectorAll('#project-results :is(article, li[data-motion-item]):not([hidden])').length,
        counted: Number(document.querySelector('#project-results').parentElement.querySelector('[role=status]').textContent.match(/\d+/)[0]),
        leftOver: document.querySelectorAll('#project-results :is([data-leaving], [data-leaving-inside], [inert], [data-motion-item][style*=position])').length,
      }));
      const { shown: all } = await look();
      for (const at of [1, 2, 3, 0, 2, 1, 3]) await chips.nth(at).click();
      assert.equal(await moving() > 0, reducedMotion === 'no-preference', `Cards travel (${reducedMotion})`);
      await page.waitForFunction(() => !document.getAnimations().some(({ id }) => id === 'item-motion'));
      const some = await look();
      assert(some.shown > 0 && some.shown < all, `Filtered: ${some.shown} of ${all}`);
      assert.deepEqual(some, { shown: some.shown, counted: some.shown, leftOver: 0 });
      await chips.first().click();
      await page.waitForTimeout(700);
      assert.deepEqual(await look(), { shown: all, counted: all, leftOver: 0 });
    } finally {
      await context.close();
    }
  }
  console.log('Project filtering checked');
}

async function verifyPhase52Features() {
  const pageErrors = [];
  const consoleErrors = [];
  const attachErrorListeners = (p) => {
    p.on('pageerror', (e) => pageErrors.push(e.message));
    p.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
  };

  // 1. Touch ripple, corner morph, cleanup, no-hover under (hover: none), and cancelled touch
  const touchCtx = await browser.newContext({
    viewport: { width: 390, height: 820 },
    isMobile: true,
    hasTouch: true,
    colorScheme: 'light',
    reducedMotion: 'no-preference',
  });
  try {
    await touchCtx.addInitScript((key) => sessionStorage.setItem(key, 'true'), introKey);
    const page = await touchCtx.newPage();
    attachErrorListeners(page);
    const client = await touchCtx.newCDPSession(page);

    await page.goto(base, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.locator('html[data-touch-ripple-ready="true"]').waitFor({ state: 'attached' });

    // No hover styles applied under (hover: none)
    const primaryBtn = page.locator('.hero-actions .button-primary').first();
    const beforeHover = await primaryBtn.evaluate((el) => {
      const s = getComputedStyle(el);
      return { bg: s.backgroundColor, transform: s.transform, boxShadow: s.boxShadow };
    });
    const btnBox = await primaryBtn.boundingBox();
    await page.mouse.move(btnBox.x + btnBox.width / 2, btnBox.y + btnBox.height / 2);
    await page.waitForTimeout(80);
    const afterHover = await primaryBtn.evaluate((el) => {
      const s = getComputedStyle(el);
      return { bg: s.backgroundColor, transform: s.transform, boxShadow: s.boxShadow };
    });
    assert.deepEqual(afterHover, beforeHover, 'Hover styles must not apply under (hover: none)');

    // Touch ripple + corner morph on press and clean node removal on release
    const pt = { x: btnBox.x + btnBox.width / 2, y: btnBox.y + btnBox.height / 2 };
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt] });
    await primaryBtn.locator('[data-touch-layer] .touch-ripple').waitFor({ state: 'attached', timeout: 500 });
    assert.equal(await primaryBtn.locator('.touch-ripple').count(), 1);
    assert.equal(await primaryBtn.getAttribute('data-touch-morph'), 'true');
    const look = (locator) => locator.evaluate(async (el) => {
      await new Promise((resolve) => setTimeout(resolve, 520));
      const { borderTopLeftRadius, scale } = getComputedStyle(el);
      return { corner: parseFloat(borderTopLeftRadius), size: Number(scale) || 1 };
    });
    assert.deepEqual(await look(primaryBtn), { corner: 12, size: 0.97 }, 'A pressed button changes its corners and its size');
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForFunction(() => document.querySelectorAll('.touch-ripple, [data-touch-layer]').length === 0, null, { timeout: 2000 });

    // Cancelled touch (>10px move inside link) never navigates and cleans up ripple nodes
    await page.goto(base + '/projects', { waitUntil: 'load' });
    const repoLink = page.getByRole('link', { name: 'RepoGrade' }).first();
    await repoLink.scrollIntoViewIfNeeded();
    // A whole card only changes its size.
    const card = page.locator('.project-card').first();
    const resting = await look(card);
    const cardBox = await card.boundingBox();
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cardBox.x + 60, y: Math.max(cardBox.y, 0) + 60 }] });
    assert.deepEqual(await look(card), { corner: resting.corner, size: 0.986 }, 'A pressed card keeps its corners');
    await client.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
    assert.deepEqual(await look(card), resting, 'A cancelled touch leaves the card as it was');
    const linkBox = await repoLink.boundingBox();
    const startPt = { x: linkBox.x + 14, y: linkBox.y + linkBox.height / 2 };
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [startPt] });
    await page.waitForTimeout(30);
    await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: startPt.x + 18, y: startPt.y }] });
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(250);
    assert.equal(new URL(page.url()).pathname, '/projects', 'Cancelled touch must never navigate');
    assert.equal(await page.locator('.touch-ripple').count(), 0);

    // A finger that scrolls starts nothing on the card below it: that work would cost the first frames of the scroll.
    await card.evaluate((el) => { window.cardChanges = 0; new MutationObserver((list) => { window.cardChanges += list.length; }).observe(el, { attributes: true, childList: true }); });
    const grip = await card.boundingBox();
    const from = { x: grip.x + 60, y: Math.max(grip.y, 0) + 300 };
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] });
    for (let step = 1; step <= 5; step += 1) await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from.x, y: from.y - step * 40 }] });
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(250);
    assert.equal(await page.evaluate(() => window.cardChanges), 0, 'A scroll must not press the card it starts on');
    // At rest, everything below the first screen is laid out ahead. Then a jump shows it at once: a part that is still skipped is empty for one frame, and that counts as a layout shift.
    await page.waitForFunction(() => !document.querySelector('[data-later]:not([data-here])'), null, { timeout: 8000 });
    const jumps = () => page.evaluate(async () => {
      const shifts = [];
      const observer = new PerformanceObserver((list) => { for (const entry of list.getEntries()) shifts.push(entry.value); });
      observer.observe({ type: 'layout-shift' });
      for (const part of [1, 0, .5, 0, .25, .75, 0]) {
        window.scrollTo({ top: part * document.documentElement.scrollHeight, behavior: 'instant' });
        await new Promise((resolve) => setTimeout(resolve, 150));
      }
      observer.disconnect();
      return shifts;
    });
    assert.deepEqual(await jumps(), [], 'A jump must not find an empty page');
    // Behind an open dialog what is far away rests, and it is there again after that.
    await page.getByRole('button', { name: 'Filters' }).first().press('Enter');
    await page.locator('dialog[open]').waitFor();
    assert(await page.locator('[data-here="resting"]').count() > 0, 'What is far away rests behind a dialog');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('dialog[open], [data-later]:not([data-here=""])'), null, { timeout: 8000 });
    assert.deepEqual(await jumps(), [], 'A jump after a dialog must not find an empty page');
    // The same after page changes, also when a finger scrolls before the page has settled.
    await page.evaluate(() => { window.moved = []; new PerformanceObserver((list) => { for (const entry of list.getEntries()) window.moved.push(entry.value); }).observe({ type: 'layout-shift' }); });
    for (const to of ['/', '/about', '/resume', '/skills', '/projects']) {
      await page.waitForFunction((detail) => !dispatchEvent(new CustomEvent('portfolio:route-request', { detail, cancelable: true })), to);
      await page.waitForURL(base + to);
      await page.waitForTimeout(350);
      await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 40, y: 600 }] });
      for (let step = 1; step <= 5; step += 1) await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 40, y: 600 - step * 70 }] });
      await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.waitForFunction(() => !document.querySelector('[data-later]:not([data-here])'), null, { timeout: 8000 });
      await page.waitForTimeout(100);
      assert.deepEqual(await page.evaluate(() => window.moved.splice(0)), [], `${to}: something moved after the page came in`);
    }

    // ScrollFade checks on /projects (applied filters + medium bar), /projects/repograde, /achievements, /skills
    await page.getByRole('button', { name: /^Filters/ }).first().click();
    const filterDialog = page.getByRole('dialog', { name: 'Filters' });
    await filterDialog.waitFor();
    await filterDialog.getByRole('button', { name: 'Developer tools' }).click();
    const showResults = filterDialog.getByRole('button', { name: /show \d+ results/i });
    const showBox = await showResults.boundingBox();
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: showBox.x + 40, y: showBox.y + showBox.height / 2 }] });
    assert.deepEqual(await look(showResults), { corner: 12, size: 0.97 }, 'Buttons in a sheet answer like all others');
    await client.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
    await showResults.click();
    await page.locator('[class*="appliedFilters"][data-scroll-fade="true"]').waitFor({ state: 'visible' });

    await page.goto(base + '/projects/api-traffic-optimizer', { waitUntil: 'load' });
    await page.locator('main nav[aria-label] [data-scroll-fade="true"]').first().waitFor({ state: 'attached' });

    await page.goto(base + '/achievements', { waitUntil: 'load' });
    assert.equal(await page.getByRole('navigation', { name: 'Achievements sections' }).locator('[data-scroll-fade="true"]').count(), 1);

    await page.goto(base + '/skills', { waitUntil: 'load' });
    for (const sel of ['[aria-labelledby="samples-heading"] div[data-scroll-fade]', '[aria-labelledby="samples-heading"] pre']) {
      const loc = page.locator(sel);
      await loc.scrollIntoViewIfNeeded();
      await page.waitForTimeout(60);
      assert.equal(await loc.getAttribute('data-scroll-fade'), 'true', `${sel} must mount ScrollFade`);
      assert.equal(await loc.evaluate((el) => getComputedStyle(el).overscrollBehaviorX), 'contain');
    }
    const codePre = page.locator('[aria-labelledby="samples-heading"] pre');
    await codePre.focus();
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(60);
    assert.ok((await codePre.evaluate((el) => el.scrollLeft)) > 0, 'Keyboard ArrowRight must scroll code block');

    await page.setViewportSize({ width: 768, height: 820 });
    for (const sel of ['[role="search"] > [data-scroll-fade]']) {
      const loc = page.locator(sel);
      await loc.scrollIntoViewIfNeeded();
      await page.waitForTimeout(60);
      assert.equal(await loc.getAttribute('data-scroll-fade'), 'true', `${sel} must mount ScrollFade`);
      assert.equal(await loc.evaluate((el) => getComputedStyle(el).overscrollBehaviorX), 'contain');
    }
    await page.setViewportSize({ width: 390, height: 820 });

    // Haptic feedback switch: default false, persists across reload, synced with shortcuts, iOS safe
    await page.goto(base, { waitUntil: 'load' });
    await page.evaluate(() => { Object.defineProperty(navigator, 'vibrate', { value: undefined, configurable: true }); });
    await page.getByRole('button', { name: 'More navigation and settings' }).click();
    const more = page.getByRole('dialog', { name: 'More Navigation & Tools' });
    await more.waitFor();
    const hapticSwitch = more.getByRole('checkbox', { name: 'Toggle haptic feedback' });
    assert.equal(await hapticSwitch.isChecked(), false, 'Haptic feedback must default off');
    // The sheet grows out of its button. Measure it at rest.
    await more.evaluate((sheet) => Promise.all(sheet.getAnimations().map((animation) => animation.finished)));
    const switchTarget = await hapticSwitch.locator('xpath=ancestor::label[1]').boundingBox();
    assert.ok(switchTarget && switchTarget.height >= 44, 'Haptic switch label target >= 44px');
    await hapticSwitch.check();
    assert.equal(await page.evaluate(() => localStorage.getItem('portfolio-haptic-enabled')), 'true');
    await page.reload({ waitUntil: 'load' });
    await page.getByRole('button', { name: 'More navigation and settings' }).click();
    await more.waitFor();
    assert.equal(await more.getByRole('checkbox', { name: 'Toggle haptic feedback' }).isChecked(), true);
    await more.getByRole('button', { name: /shortcuts/i }).click();
    const shortcutsDialog = page.getByRole('dialog', { name: 'Keyboard Shortcuts' });
    await shortcutsDialog.waitFor();
    assert.equal(await shortcutsDialog.getByRole('checkbox', { name: 'Toggle haptic feedback' }).isChecked(), true);
    await shortcutsDialog.getByRole('checkbox', { name: 'Toggle haptic feedback' }).uncheck();
    assert.equal(await page.evaluate(() => localStorage.getItem('portfolio-haptic-enabled')), 'false');
    await client.detach();
  } finally {
    await touchCtx.close();
  }

  // 2. Reduced motion touch falls back to static state layer with zero ripple nodes & check migrated morphs
  const reducedCtx = await browser.newContext({ viewport: { width: 390, height: 820 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  try {
    await reducedCtx.addInitScript((key) => sessionStorage.setItem(key, 'true'), introKey);
    const page = await reducedCtx.newPage();
    attachErrorListeners(page);
    await page.goto(base, { waitUntil: 'load' });
    await page.locator('.brand-mark[data-shared-morph]').waitFor({ state: 'attached' });
    await page.locator('html[data-touch-ripple-ready="true"]').waitFor({ state: 'attached' });
    assert.equal(await page.locator('.brand-mark[data-shared-morph]').count(), 1);
    const cdp = await reducedCtx.newCDPSession(page);
    const btn = page.locator('.hero-actions .button-primary').first();
    const box = await btn.boundingBox();
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }] });
    await page.waitForTimeout(130);
    assert.equal(await btn.getAttribute('data-touch-pressed'), 'true');
    assert.equal(await page.locator('.touch-ripple').count(), 0);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await cdp.detach();

    await page.setViewportSize({ width: 1024, height: 820 });
    await page.goto(base + '/about', { waitUntil: 'load' });
    await page.locator('[data-route-ready=true]').waitFor({ state: 'attached' });
    assert.equal(await page.locator('.stage-form').evaluate((form) => form.getAnimations().length), 0);

    await page.setViewportSize({ width: 600, height: 820 });
    await page.goto(base + '/projects', { waitUntil: 'load' });
    await page.waitForFunction(() => document.querySelectorAll('[data-scroll-fade="true"]').length >= 2);
    assert.equal(await page.locator('[data-scroll-fade="true"]').count() >= 2, true);
  } finally {
    await reducedCtx.close();
  }

  assert.deepEqual(pageErrors, [], `Unexpected page errors: ${pageErrors.join('; ')}`);
  assert.deepEqual(consoleErrors, [], `Unexpected console errors: ${consoleErrors.join('; ')}`);
  console.log('Phase 52 interaction checks (ripple, haptics, ScrollFade, migrated morphs) passed');
}

/** Text that is still fading in has too little contrast for axe. */
/** Also when some of it is cancelled, such as the hover of a button that only passed under the mouse. */
const motionEnds = (dialog) => dialog.evaluate(async (element) => { await Promise.allSettled(element.getAnimations({ subtree: true }).map((animation) => animation.finished)); });

/** A card opens into its page, and every way back leads to the same card, however quick the visitor is. */
async function verifyProjectPages() {
  for (const touch of [true, false]) {
    const context = await browser.newContext({ viewport: touch ? { width: 390, height: 844 } : { width: 1440, height: 900 }, isMobile: touch, hasTouch: touch });
    try {
      await context.addInitScript((key) => {
        sessionStorage.setItem(key, 'true');
        window.shifts = [];
        new PerformanceObserver((list) => list.getEntries().forEach((entry) => { if (!entry.hadRecentInput) window.shifts.push(entry.value); })).observe({ type: 'layout-shift' });
      }, introKey);
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (error) => errors.push(String(error)));
      const open = async (path) => {
        await page.goto(base + path);
        await page.locator('[data-route-ready=true]').waitFor({ state: 'attached' });
        // The motion runtime loads after the page. It answers for the page that is already here.
        await page.waitForFunction(() => !dispatchEvent(new CustomEvent('portfolio:route-request', { detail: location.pathname, cancelable: true })));
      };
      const press = (locator) => touch ? locator.tap() : locator.click();
      const settled = async (path, title) => {
        // The address changes first, the page a moment later.
        await page.waitForFunction(([path, title]) => location.pathname === path && !document.documentElement.dataset.routeTransition && document.activeElement?.matches('main h1') && document.activeElement.textContent === title, [path, title]);
        assert.equal(await page.locator('main h1').count(), 1, `${path} is there once`);
        assert.equal(await page.locator('main [style*="view-transition-name"]').count(), 0, `${path} keeps the marks of the last change`);
      };

      await open('/projects');
      const card = page.locator('main .project-card', { has: page.locator('a[href="/projects/learnflex"]') }).first();
      await card.scrollIntoViewIfNeeded();
      await page.waitForTimeout(400);
      const topOf = () => card.evaluate((element) => Math.round(element.getBoundingClientRect().top));
      const top = await topOf();
      const colorOf = (locator) => locator.evaluate((element) => getComputedStyle(element).backgroundColor);
      const panel = (slug) => page.locator(`main [data-part=panel][data-project=${slug}]`).first();
      const color = await colorOf(card);
      for (const back of ['browser', 'link']) {
        await press(card.locator('a.project-title-link'));
        await settled('/projects/learnflex', 'LearnFlex');
        assert.equal(await page.locator('main h1 [data-part=title] > span').evaluate((name) => getComputedStyle(name).color), color, 'The name on its page has the color of its card');
        assert.equal(await page.evaluate(() => scrollY), 0, 'A project page opens at its top');
        if (back === 'browser') await page.goBack();
        else await press(page.locator('main a[data-returns]').first());
        await settled('/projects', 'Projects.');
        const after = await topOf();
        assert.ok(Math.abs(after - top) <= 2, `The card was at ${top}px and is at ${after}px after the ${back} brought the visitor back`);
      }
      // The quick preview grows into the same page, and is not there when the visitor comes back.
      await press(card.getByRole('button'));
      const preview = page.locator('main dialog[open]');
      await preview.waitFor();
      await motionEnds(preview);
      await press(preview.locator('a[href="/projects/learnflex"]'));
      await settled('/projects/learnflex', 'LearnFlex');
      await page.goBack();
      await settled('/projects', 'Projects.');
      assert.equal(await page.locator('dialog[open]').count(), 0);
      assert.ok(Math.abs(await topOf() - top) <= 2, 'The card is in its place after the quick preview');
      // "Back" while the card is still growing. Before the address has changed it would leave this page.
      await card.locator('a.project-title-link').evaluate((link) => {
        const goBack = () => { if (location.pathname === '/projects') requestAnimationFrame(goBack); else setTimeout(() => history.back(), 40); };
        link.click();
        goBack();
      });
      await page.waitForFunction(() => location.pathname !== '/projects');
      await page.waitForTimeout(300);
      await settled('/projects', 'Projects.');

      // A link to a section is an entry in the history too, and it belongs to its page.
      await open('/projects/repograde');
      const name = await page.locator('main h1').textContent();
      await press(page.locator('main a[href="#project-features"]'));
      await page.locator('main a[href="#project-features"][aria-current]').waitFor();
      const next = page.locator('main nav a[rel=next]');
      const nextPath = await next.getAttribute('href');
      assert.notEqual(await colorOf(next), await colorOf(panel('repograde')), 'The next project has its own color');
      await next.scrollIntoViewIfNeeded();
      await press(next);
      await page.waitForFunction((path) => location.pathname === path, nextPath);
      await page.waitForFunction(() => !document.documentElement.dataset.routeTransition);
      await page.goBack();
      await settled('/projects/repograde', name);

      assert.deepEqual(errors, []);
      assert.deepEqual(await page.evaluate(() => window.shifts), [], 'layout shifts');
    } finally {
      await context.close();
    }
  }
  console.log('Project pages and the ways back checked');
}

/** The line fills down to 60% of the screen, and every shape it reaches is filled too. Scrolling up empties both again. */
/** The toolbar of a project page on a phone. */
async function verifyProjectToolbar() {
  const open = async (path, options) => {
    const context = await browser.newContext({ isMobile: true, hasTouch: true, ...options });
    await context.addInitScript((key) => {
      try { sessionStorage.setItem(key, 'true'); } catch { /* a page without scripts */ }
      window.shifts = [];
      new PerformanceObserver((list) => list.getEntries().forEach((entry) => window.shifts.push(entry.value))).observe({ type: 'layout-shift' });
    }, introKey);
    const page = await context.newPage();
    page.setDefaultTimeout(10_000);
    page.on('pageerror', (error) => failures.push(`The toolbar: ${error.message}`));
    await page.goto(base + path, { waitUntil: 'load' });
    if (options.javaScriptEnabled !== false) await page.locator('[data-route-ready=true]').waitFor({ state: 'attached' });
    await page.waitForTimeout(300);
    return page;
  };
  /** Scrolls in small steps, as a finger does, and waits until the toolbar has settled. */
  const scroll = async (page, by) => {
    for (let step = 0; step < 6; step += 1) { await page.evaluate((top) => window.scrollBy({ top, behavior: 'instant' }), by / 6); await page.waitForTimeout(30); }
    await page.waitForTimeout(750);
  };
  const toolbar = (page) => page.getByRole('toolbar', { name: 'Project actions' });
  // What can be seen and pressed, and what is wrong with it.
  const look = (page) => page.locator('[data-page-toolbar]').evaluate((bar) => {
    const parts = [...bar.children].filter((part) => !part.hidden).map((part) => ({ part, box: (part.matches('[class*=action]') ? part.firstElementChild : part).getBoundingClientRect(), shown: getComputedStyle(part).opacity === '1' && getComputedStyle(part).visibility === 'visible' }));
    const shown = parts.filter((entry) => entry.shown);
    const wrong = [];
    for (const { box } of shown) if (box.left < 16 || box.right > innerWidth - 16 || box.bottom > innerHeight - 15.5) wrong.push(`too near to the edge: ${box.left} ${box.right} ${box.bottom}`);
    if (shown.length > 1 && Math.abs(shown[1].box.left - shown[0].box.right - 8) > .6) wrong.push(`${shown[1].box.left - shown[0].box.right}px between bar and button`);
    if (shown.length > 1 && Math.abs(shown[0].box.top + shown[0].box.bottom - shown[1].box.top - shown[1].box.bottom) > 1) wrong.push('bar and button are not on one line');
    for (const { part } of shown) for (const control of part.querySelectorAll('a, button')) {
      const { left, top, width, height } = control.getBoundingClientRect();
      if (Math.min(width, height) < 47.5) wrong.push(`${control.ariaLabel}: ${width}x${height}`);
      if (!control.contains(document.elementFromPoint(left + width / 2, top + height / 2))) wrong.push(`${control.ariaLabel} cannot be pressed`);
    }
    // Beside and between the two, a finger means the page.
    if (bar.contains(document.elementFromPoint(18, innerHeight - 40))) wrong.push('the page cannot be pressed beside it');
    if (shown.length > 1 && Math.abs(innerWidth - shown[1].box.right - 16) > .6) wrong.push('the two do not stand on the right');
    return { bar: parts[0].shown ? Math.round(parts[0].box.height) : 0, button: parts[1]?.shown ? Math.round(parts[1].box.height) : 0, center: shown.length === 1 && Math.abs(shown[0].box.left + shown[0].box.right - innerWidth) < 1, navigation: document.querySelector('nav[aria-label="Mobile Navigation"]').offsetWidth, wrong };
  });

  for (const [width, height, button] of [[320, 640, 56], [360, 780, 80], [390, 844, 80], [568, 320, 80]]) {
    const at = `${width}x${height}`;
    const page = await open('/projects/repograde', { viewport: { width, height } });
    await page.locator('#project-links').evaluate((links) => links.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await scroll(page, -60);
    // The page's own button is there, so the bar is alone and in the middle.
    assert.deepEqual(await look(page), { bar: 64, button: 0, center: true, navigation: 0, wrong: [] }, `${at}: beside the button of the page`);
    await page.locator('#project-features').evaluate((part) => part.scrollIntoView({ block: 'start', behavior: 'instant' }));
    for (const by of [120, -60]) {
      await scroll(page, by);
      assert.deepEqual(await look(page), { bar: 64, button, center: false, navigation: 0, wrong: [] }, `${at}: further down the page`);
    }
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await page.waitForTimeout(900);
    const end = await look(page);
    assert.deepEqual([end.bar, end.button, end.wrong], [64, button, []], `${at}: everything is there at the end of the page`);
    const covered = await page.evaluate(() => {
      const top = Math.min(...[...document.querySelectorAll('[data-page-toolbar] :is(a, button)')].map((control) => control.getBoundingClientRect().top));
      return [...document.querySelectorAll('.site-footer :is(a, button)')].filter((control) => control.getBoundingClientRect().bottom > top).map((control) => control.textContent);
    });
    assert.deepEqual(covered, [], `${at}: it covers the end of the page`);
    assert.deepEqual(await page.evaluate(() => window.shifts), [], `${at}: something on the page jumped`);
    await page.context().close();
  }

  // Without anything to open, the bar is alone all the way.
  const alone = await open('/projects/wanderstay', { viewport: { width: 390, height: 640 } });
  for (const by of [0, 240, -60]) {
    await scroll(alone, by);
    assert.deepEqual(await look(alone), { bar: 64, button: 0, center: true, navigation: 0, wrong: [] }, 'a project without links');
  }
  await alone.context().close();

  // Several sites: the button leads to those with the names.
  const several = await open('/projects/bd-buildcon-bhumi-developers', { viewport: { width: 390, height: 844 } });
  await several.locator('#project-features').evaluate((part) => part.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await several.waitForTimeout(750);
  await toolbar(several).getByRole('link', { name: 'Explore the project' }).tap();
  await several.waitForFunction(() => { const { top, bottom } = document.querySelector('#project-links').getBoundingClientRect(); return top >= 0 && bottom <= innerHeight - 96; });
  await several.waitForTimeout(400);
  assert.equal((await look(several)).button, 0, 'the button is gone where it leads');
  await several.context().close();

  // Every button does what it says.
  const page = await open('/projects/repograde', { viewport: { width: 390, height: 844 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const share = toolbar(page).getByRole('button', { name: 'Share project' });
  await page.evaluate(() => { navigator.share = async (data) => { window.sent = data; }; });
  await share.tap();
  assert.deepEqual(await page.evaluate(() => window.sent), { title: await page.title(), url: `${base}/projects/repograde` });
  await page.evaluate(() => { navigator.share = async () => { throw new DOMException('closed', 'AbortError'); }; });
  await share.tap();
  await page.waitForTimeout(300);
  assert.equal(await page.locator('.toast-region').innerText(), '', 'closing the share sheet says nothing');
  await page.evaluate(() => { navigator.share = undefined; });
  await share.tap();
  await page.getByText('Link copied').waitFor();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), `${base}/projects/repograde`);
  await page.waitForTimeout(500);
  const [toast, bar] = await page.evaluate(() => ['.toast-region > *', '[data-page-toolbar] > *'].map((part) => document.querySelector(part).getBoundingClientRect()).map(({ top, bottom }) => ({ top, bottom })));
  assert(toast.bottom <= bar.top, 'the message lies over the toolbar');

  const pictures = toolbar(page).getByRole('button', { name: 'Screenshots' });
  await pictures.tap();
  const viewer = page.locator('dialog.detail-lightbox');
  await viewer.waitFor();
  await page.waitForTimeout(700);
  assert.match(await viewer.innerText(), /1 of 2/);
  await page.keyboard.press('Escape');
  await viewer.waitFor({ state: 'hidden' });
  assert(await pictures.evaluate((button) => button === document.activeElement), 'the focus goes back to the button');

  const settled = (title) => page.waitForFunction((text) => !document.documentElement.dataset.routeTransition && document.activeElement.matches('main h1') && document.activeElement.textContent === text, title);
  await toolbar(page).getByRole('link', { name: 'Next project, Hindsight' }).tap();
  await page.waitForURL(`${base}/projects/hindsight`);
  await settled('Hindsight');
  assert.equal(await toolbar(page).count(), 1);
  assert.deepEqual((await look(page)).wrong, []);
  await toolbar(page).getByRole('link', { name: 'All projects' }).tap();
  await page.waitForURL(`${base}/projects`);
  await settled('Projects.');
  assert.deepEqual(await page.evaluate(() => [document.querySelectorAll('[data-page-toolbar]').length, document.querySelector('nav[aria-label="Mobile Navigation"]').offsetWidth]), [0, 390], 'the list has the navigation bar again');
  await page.goBack();
  await page.waitForURL(`${base}/projects/hindsight`);
  await settled('Hindsight');
  assert.deepEqual((await look(page)).wrong, []);
  assert.equal((await look(page)).navigation, 0);
  await page.context().close();

  // The arrows go along it, and Tab goes through it.
  const keys = await open('/projects/repograde', { viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await keys.locator('#project-features').evaluate((part) => part.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await scroll(keys, 120);
  assert.deepEqual(await keys.locator('[data-page-toolbar] > :not([hidden])').evaluateAll((parts) => parts.map((part) => /translate|scale/.test(getComputedStyle(part).transitionProperty))), [false, false], 'with reduced motion it only fades');
  await keys.locator('nav[aria-label="Previous and next projects"] a').first().focus();
  await keys.keyboard.press('Shift+Tab');
  const focused = () => keys.evaluate(() => document.activeElement.ariaLabel);
  assert.equal(await focused(), 'Visit live site (opens in new tab)');
  for (const [key, name] of [['ArrowLeft', 'Next project, Hindsight'], ['Home', 'All projects'], ['ArrowLeft', 'All projects'], ['ArrowRight', 'Screenshots'], ['End', 'Visit live site (opens in new tab)'], ['ArrowRight', 'Visit live site (opens in new tab)']]) {
    await keys.keyboard.press(key);
    assert.equal(await focused(), name, key);
  }
  await keys.context().close();

  // Larger windows keep their navigation, and paper has neither.
  for (const width of [600, 768, 1440]) {
    const large = await open('/projects/repograde', { viewport: { width, height: 900 }, isMobile: false, hasTouch: false });
    assert.equal(await large.locator('[data-page-toolbar]').isVisible(), false, `${width}px: a toolbar`);
    assert.equal(await large.locator('nav[data-fixed-ui]:visible').count(), 1, `${width}px: the navigation rail`);
    await large.context().close();
  }
  const plain = await open('/projects/repograde', { viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
  assert.deepEqual(await toolbar(plain).locator('a:visible, button:visible').evaluateAll((controls) => controls.map((control) => control.ariaLabel)), ['All projects', 'Next project, Hindsight'], 'without scripts');
  await plain.emulateMedia({ media: 'print' });
  assert.equal(await plain.locator('[data-page-toolbar]').isVisible(), false, 'on paper');
  await plain.context().close();
}

/** "Your photo" in the window for the colors, and the card with the colors in it. */
async function verifyPhotoColors() {
  const { colors } = interfaceCopy;
  const open = async (path, options) => {
    const context = await browser.newContext(options);
    await context.addInitScript((key) => {
      sessionStorage.setItem(key, 'true');
      window.shifts = [];
      new PerformanceObserver((list) => list.getEntries().forEach((entry) => { if (!entry.hadRecentInput) window.shifts.push(entry.value); })).observe({ type: 'layout-shift' });
    }, introKey);
    const page = await context.newPage();
    page.setDefaultTimeout(10_000);
    page.on('pageerror', (error) => failures.push(`Colors from a photo: ${error.message}`));
    await page.goto(base + path, { waitUntil: 'load' });
    await page.locator('[data-route-ready=true]').waitFor({ state: 'attached' });
    return page;
  };
  /** A sunset over dark hills, or a gray wall. Drawn by the browser, larger than a phone's screen. */
  const draw = async (page, kind) => ({ name: `${kind}.png`, mimeType: 'image/png', buffer: Buffer.from(await page.evaluate((what) => {
    const canvas = document.createElement('canvas');
    [canvas.width, canvas.height] = [1600, 1200];
    const context = canvas.getContext('2d');
    const fill = (color, ...box) => { context.fillStyle = color; context.fillRect(...box); };
    if (what === 'wall') { fill('#6b6b6b', 0, 0, 1600, 1200); fill('#d0d0d0', 0, 0, 1600, 300); }
    else { fill('#d65a4a', 0, 0, 1600, 420); fill('#f3a24c', 0, 420, 1600, 260); fill('#4a2a58', 0, 680, 1600, 520); }
    return canvas.toDataURL('image/png').split(',')[1];
  }, kind), 'base64') });
  const small = (page) => page.viewportSize().width < 840;
  const picker = (page) => page.getByRole('dialog', { name: colors.title });
  const openPicker = async (page) => {
    if (small(page)) {
      await page.getByRole('button', { name: 'More navigation and settings' }).click();
      await page.locator('dialog[open]').getByRole('button', { name: colors.label }).click();
    } else await page.locator('.header-palette button').click();
    await picker(page).getByRole('button', { name: colors.photo }).waitFor();
  };
  const choose = async (page, file) => { await openPicker(page); await picker(page).locator('input[type=file]').setInputFiles(file); };
  const card = (page) => page.getByRole('region', { name: colors.photoTitle });
  const dots = (page) => card(page).getByRole('radio');
  const seedOf = (page) => page.evaluate(() => document.documentElement.dataset.colorSeed ?? null);
  /** Until the page has this color and nothing moves any more. */
  const wears = async (page, seed) => {
    await page.waitForFunction((color) => (document.documentElement.dataset.colorSeed ?? null) === color, seed);
    await page.waitForFunction(() => !document.getAnimations().some((animation) => animation.playState === 'running' && animation.timeline === document.timeline && animation.effect.getTiming().iterations !== Infinity));
  };
  /** What is wrong with the place of the card. */
  const place = (page) => card(page).evaluate((element) => {
    const box = element.getBoundingClientRect();
    const wrong = [];
    if (box.left < 8 || box.right > document.documentElement.clientWidth - 8 || box.top < 0) wrong.push(`it leaves the screen: ${box.left} ${box.top} ${box.right}`);
    for (const bar of document.querySelectorAll('nav[data-fixed-ui], [data-page-toolbar] > *')) {
      const { left, right, top, bottom } = bar.getBoundingClientRect();
      if (right - left && left < box.right && right > box.left && top < box.bottom && bottom > box.top) wrong.push('it covers a bar');
    }
    for (const control of element.querySelectorAll('button')) {
      const { left, top, width, height } = control.getBoundingClientRect();
      if (Math.min(width, height) < 48) wrong.push(`${control.ariaLabel}: ${width}x${height}`);
      if (!control.contains(document.elementFromPoint(left + width / 2, top + height / 2))) wrong.push(`${control.ariaLabel} cannot be pressed`);
    }
    const parts = [...element.querySelectorAll('h2, img, button')].map((part) => part.getBoundingClientRect());
    for (const [index, first] of parts.entries()) for (const second of parts.slice(index + 1)) if (first.left < second.right - .5 && first.right > second.left + .5 && first.top < second.bottom - .5 && first.bottom > second.top + .5) wrong.push('two parts of it overlap');
    return wrong;
  });

  for (const [width, height, colorScheme] of [[320, 640, 'light'], [360, 780, 'dark'], [390, 844, 'light'], [768, 1024, 'dark'], [1440, 900, 'light']]) {
    const at = `${width}px ${colorScheme}`;
    const page = await open('/', { viewport: { width, height }, colorScheme, isMobile: width < 600, hasTouch: width < 840 });
    const sunset = await draw(page, 'sunset');
    await openPicker(page);
    await page.getByText(colors.photoNote).last().waitFor();
    // From here on nothing may leave the device: only parts of the site itself are loaded.
    const sent = [];
    page.on('request', (request) => { if (request.method() !== 'GET' || request.postDataBuffer() || new URL(request.url()).origin !== new URL(base).origin && !request.url().startsWith('data:') || request.url().length > 2000 && !request.url().startsWith('data:')) sent.push(`${request.method()} ${request.url().slice(0, 80)}`); });
    await picker(page).locator('input[type=file]').setInputFiles(sunset);
    await card(page).waitFor();
    await wears(page, '#D65A4A');
    assert.deepEqual(await place(page), [], at);
    assert.deepEqual(await dots(page).evaluateAll((all) => all.map((dot) => dot.ariaChecked)), ['true', ...Array(await dots(page).count() - 1).fill('false')], at);
    assert(await dots(page).count() > 1, `${at}: one color to choose from`);
    assert.equal(await page.locator('dialog[open]').count(), 0, `${at}: the window is closed`);
    assert(await card(page).evaluate((element) => element === document.activeElement), `${at}: the focus is on the card`);
    const other = await dots(page).nth(1).getAttribute('aria-label');
    await dots(page).nth(1).click();
    await wears(page, other);
    assert.equal(await dots(page).nth(1).getAttribute('aria-checked'), 'true', at);
    const axe = await new AxeBuilder({ page }).include('[data-photo-colors]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    assert.deepEqual(axe.violations.map((violation) => violation.id), [], at);

    // It comes along to other pages, and their end stays clear of it.
    await page.waitForFunction(() => !dispatchEvent(new CustomEvent('portfolio:route-request', { detail: '/projects/repograde', cancelable: true })));
    await page.waitForURL(`${base}/projects/repograde`);
    await page.waitForFunction(() => !document.documentElement.dataset.routeTransition && document.activeElement.matches('main h1'));
    assert.deepEqual(await place(page), [], `${at}: on a project page`);
    // Below the first screen the page is laid out once it has arrived. On a large screen nothing waits.
    if (width < 840) await page.waitForFunction(() => !document.querySelector('[data-later]:not([data-here])'));
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await page.waitForTimeout(400);
    const [end, top] = await page.evaluate(() => [Math.max(...[...document.querySelectorAll('.site-footer :is(a, button)')].map((control) => control.getBoundingClientRect().bottom)), document.querySelector('[data-photo-colors]').getBoundingClientRect().top]);
    assert(end <= top, `${at}: it covers the end of the page`);

    await card(page).getByRole('button', { name: colors.closePhoto }).click();
    await card(page).waitFor({ state: 'detached' });
    assert(await page.evaluate((phone) => document.activeElement.matches(phone ? '#main-content' : '.header-palette button, nav [aria-haspopup]'), width < 600), `${at}: the focus is lost`);
    assert.equal(await seedOf(page), other, `${at}: the colors stay`);
    assert.deepEqual(sent, [], at);
    assert.deepEqual(await page.evaluate(() => window.shifts), [], `${at}: something jumped`);
    // Of the photo itself nothing is kept.
    assert.deepEqual(await page.evaluate(() => [localStorage, sessionStorage].flatMap((store) => Object.entries(store)).filter(([, value]) => /data:|blob:/.test(value) || value.length > 6000).map(([key]) => key)), [], at);
    await page.reload({ waitUntil: 'load' });
    assert.equal(await seedOf(page), other, `${at}: also after a reload`);
    assert.equal(await card(page).count(), 0);
    await page.context().close();
  }

  // With the keyboard, and with reduced motion.
  const keys = await open('/', { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const sunset = await draw(keys, 'sunset');
  const asked = keys.waitForEvent('filechooser');
  await keys.locator('.header-palette button').focus();
  await keys.keyboard.press('Enter');
  const button = picker(keys).getByRole('button', { name: colors.photo });
  await button.waitFor();
  assert.equal(await keys.evaluate(() => document.activeElement.textContent), colors.default, 'the window starts at the palette of the site');
  await keys.keyboard.press('Tab');
  assert(await button.evaluate((element) => element === document.activeElement), 'Tab leads to the photo');
  await keys.keyboard.press('Enter');
  await (await asked).setFiles(sunset);
  await card(keys).waitFor();
  await wears(keys, '#D65A4A');
  await keys.keyboard.press('Tab');
  assert.equal(await keys.evaluate(() => document.activeElement.ariaLabel), colors.closePhoto);
  await keys.keyboard.press('Tab');
  const all = await dots(keys).evaluateAll((list) => list.map((dot) => dot.ariaLabel));
  for (const [key, index] of [['ArrowRight', 1], ['ArrowLeft', 0], ['ArrowLeft', all.length - 1], ['ArrowDown', 0]]) {
    await keys.keyboard.press(key);
    await wears(keys, all[index]);
    assert.equal(await keys.evaluate(() => document.activeElement.ariaLabel), all[index], key);
  }
  // Quick keys: the last one counts.
  for (let press = 0; press < all.length + 1; press += 1) await keys.keyboard.press('ArrowRight');
  await wears(keys, all[1]);
  await keys.waitForTimeout(300);
  assert.equal(await seedOf(keys), all[1], 'after quick keys');
  await keys.keyboard.press('Escape');
  await card(keys).waitFor({ state: 'detached' });
  assert(await keys.locator('.header-palette button').evaluate((control) => control === document.activeElement), 'the focus goes back to the button for the colors');
  await keys.context().close();

  // The same photo again, another one while the card is there, one that is none, and the picker beside it.
  const page = await open('/', { viewport: { width: 1440, height: 900 } });
  const [first, wall] = [await draw(page, 'sunset'), await draw(page, 'wall')];
  for (const [file, seed] of [[first, '#D65A4A'], [first, '#D65A4A'], [wall, '#6B6B6B'], [first, '#D65A4A']]) {
    await choose(page, file);
    await wears(page, seed);
    assert.equal(await card(page).count(), 1);
    assert.equal(await dots(page).first().getAttribute('aria-label'), seed);
  }
  await choose(page, { name: 'broken.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('this is not a picture') });
  await picker(page).getByText(colors.unreadablePhoto).waitFor();
  assert.equal(await seedOf(page), '#D65A4A', 'a broken file changes nothing');
  await picker(page).getByRole('radio', { name: /^Lagoon/ }).click();
  await wears(page, '#006A60');
  await page.keyboard.press('Escape');
  await picker(page).waitFor({ state: 'detached' });
  assert.equal(await dots(page).and(page.locator('[aria-checked=true]')).count(), 0, 'another color is chosen in the window');
  await dots(page).first().click();
  await wears(page, '#D65A4A');
  await page.locator('.theme-control').getByRole('radio', { name: 'Dark' }).check({ force: true });
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark');
  assert.equal(await seedOf(page), '#D65A4A', 'dark in the same colors');
  await page.context().close();
}

/** The window for the colors: at every size all of it can be seen and pressed, the chosen form grows, and the page takes its colors. And the large panels of a project's story. */
async function verifyColorWindow() {
  const { colors } = interfaceCopy;
  const open = async (path, options) => {
    const context = await browser.newContext(options);
    // In the window the forms make room for the chosen one. The page behind it stays. A rail that is higher than the window has a scrollbar that comes and goes.
    await context.addInitScript((key) => {
      sessionStorage.setItem(key, 'true');
      window.shifts = [];
      new PerformanceObserver((list) => list.getEntries().forEach((entry) => { const behind = entry.sources.filter(({ node }) => !node?.closest?.('dialog, nav')); if (!entry.hadRecentInput && behind.length) window.shifts.push(`${entry.value} ${behind.map(({ node }) => node?.outerHTML?.slice(0, 90))}`); })).observe({ type: 'layout-shift' });
    }, introKey);
    const page = await context.newPage();
    page.setDefaultTimeout(10_000);
    page.on('pageerror', (error) => failures.push(`The window for the colors: ${error.message}`));
    await page.goto(base + path, { waitUntil: 'load' });
    await page.locator('[data-route-ready=true]').waitFor({ state: 'attached' });
    return page;
  };
  const picker = (page) => page.getByRole('dialog', { name: colors.title });
  const quiet = (page) => page.waitForFunction(() => !document.getAnimations().some((animation) => animation.playState === 'running' && animation.timeline === document.timeline && animation.effect.getTiming().iterations !== Infinity));
  /** On a phone the button is in the sheet with everything else. */
  const show = async (page) => {
    const button = page.locator('.header-palette button');
    if (await button.isVisible()) await button.click();
    else {
      await page.getByRole('button', { name: 'More navigation and settings' }).click();
      await page.locator('dialog[open]').getByRole('button', { name: colors.label }).click();
    }
    await picker(page).waitFor();
    await quiet(page);
  };
  const faults = (page) => picker(page).evaluate((dialog) => {
    const edge = dialog.getBoundingClientRect();
    const wrong = [];
    if (dialog.scrollHeight > dialog.clientHeight + 1 || dialog.scrollWidth > dialog.clientWidth + 1) wrong.push('it scrolls');
    const parts = [...dialog.querySelectorAll('h2, p, button, label')].filter((part) => part.offsetWidth > 2);
    const boxes = parts.map((part) => part.getBoundingClientRect());
    parts.forEach((part, at) => {
      const box = boxes[at], name = part.textContent.trim() || part.ariaLabel;
      if (box.left < edge.left || box.right > edge.right || box.top < edge.top || box.bottom > edge.bottom) wrong.push(`${name} leaves the window`);
      if (part.matches('button, label')) {
        if (Math.min(box.width, box.height) < 47.5) wrong.push(`${name}: ${Math.round(box.width)}x${Math.round(box.height)}`);
        if (!part.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2))) wrong.push(`${name} cannot be pressed`);
      }
      parts.slice(at + 1).forEach((other, index) => {
        const next = boxes[at + 1 + index];
        if (box.left < next.right - 1 && box.right > next.left + 1 && box.top < next.bottom - 1 && box.bottom > next.top + 1) wrong.push(`${name} lies over ${other.textContent.trim() || other.ariaLabel}`);
      });
    });
    return wrong;
  });
  /** The side of each form. */
  const sides = (page) => picker(page).locator('[data-mark]').evaluateAll((marks) => marks.map((mark) => mark.offsetWidth));

  const sizes = async (list) => {
    for (const [width, height] of list) {
      const page = await open('/', { viewport: { width, height }, isMobile: width < 600, hasTouch: width < 840, colorScheme: width % 2 ? 'dark' : 'light' });
      await show(page);
      for (const place of [0, 2, 4]) {
        await picker(page).getByRole('radio', { name: [colors.default, ...colors.presets.map(({ label }) => label)][place], exact: true }).click();
        await page.waitForFunction((seed) => (document.documentElement.dataset.colorSeed ?? null) === seed, place ? colors.presets[place - 1].seed.toUpperCase() : null);
        await quiet(page);
        assert.deepEqual(await faults(page), [], `${width}x${height}, palette ${place}`);
        const seen = await sides(page);
        assert(seen.every((side, at) => at === place ? side > Math.min(...seen) * 1.5 : side === Math.min(...seen)), `${width}x${height}: only the chosen form is large: ${seen}`);
      }
      const axe = await new AxeBuilder({ page }).include('dialog[open]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      assert.deepEqual(axe.violations.map(({ id }) => id), [], `${width}x${height}`);
      assert.deepEqual(await page.evaluate(() => window.shifts), [], `${width}x${height}: something jumped`);
      await page.context().close();
    }
  };
  const keys = async () => {
    const page = await open('/about', { viewport: { width: 1440, height: 900 } });
    const button = page.locator('.header-palette button');
    await button.focus();
    await page.keyboard.press('Enter');
    await picker(page).waitFor();
    const focused = () => page.evaluate(() => document.activeElement.textContent);
    assert.equal(await focused(), colors.default);
    const [violet, , , berry] = colors.presets;
    for (const [key, { label, seed }] of [['ArrowRight', violet], ['End', berry], ['ArrowRight', { label: colors.default, seed: null }], ['ArrowLeft', berry], ['Home', { label: colors.default, seed: null }]]) {
      await page.keyboard.press(key);
      await page.waitForFunction((color) => (document.documentElement.dataset.colorSeed ?? null) === color, seed?.toUpperCase() ?? null);
      assert.equal(await focused(), label, key);
    }
    // Quick keys: every one counts.
    for (let press = 0; press < 7; press += 1) await page.keyboard.press('ArrowRight');
    await page.waitForFunction((color) => document.documentElement.dataset.colorSeed === color, colors.presets[1].seed.toUpperCase());
    await quiet(page);
    assert.equal(await focused(), colors.presets[1].label, 'quick keys');
    assert.equal(await picker(page).locator('[role=radio][aria-checked=true]').textContent(), colors.presets[1].label);
    // A color of one's own: none of the forms is large, and the others share the room.
    await quiet(page);
    await picker(page).locator('input[type=color]').fill('#ff4081');
    await page.waitForFunction(() => document.documentElement.dataset.colorSeed === '#FF4081');
    await quiet(page);
    assert.equal(new Set(await sides(page)).size, 1);
    assert.equal(await picker(page).locator('input[type=color]').inputValue(), '#ff4081');
    assert.equal(await picker(page).locator('[role=radio][aria-checked=true]').count(), 0);
    // Light and dark in the same window.
    await picker(page).getByRole('radio', { name: 'Dark' }).check({ force: true });
    await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark');
    assert.equal(await page.evaluate(() => document.documentElement.dataset.colorSeed), '#FF4081');
    await page.keyboard.press('Escape');
    await picker(page).waitFor({ state: 'detached' });
    assert(await button.evaluate((element) => element === document.activeElement), 'the focus goes back');
    await page.context().close();
  };
  /** The form grows from where it was, not at once. With reduced motion nothing moves. */
  const grows = async (reducedMotion) => {
    const page = await open('/', { viewport: { width: 1440, height: 900 }, reducedMotion });
    await show(page);
    await picker(page).evaluate((dialog) => {
      window.widths = [];
      const mark = dialog.querySelectorAll('[data-mark]')[3];
      const look = () => { window.widths.push(Math.round(mark.getBoundingClientRect().width)); requestAnimationFrame(look); };
      look();
    });
    await picker(page).getByRole('radio', { name: 'Amber' }).click();
    await page.waitForFunction(() => document.documentElement.dataset.colorSeed === '#805600');
    await quiet(page);
    await page.waitForTimeout(100);
    const widths = await page.evaluate(() => window.widths);
    const between = widths.filter((width) => width > widths[0] + 2 && width < widths.at(-1) - 2).length;
    assert(widths.at(-1) > widths[0] * 1.5, `${widths[0]} to ${widths.at(-1)}`);
    assert.equal(between > 0, reducedMotion === 'no-preference', `${reducedMotion}: ${between} steps between`);
    await page.context().close();
  };
  /** Every tile of a story holds its words, clear of its form, and the problem gets its color while it is read. */
  const story = async (widths) => {
    for (const slug of ['repograde', 'hindsight', 'api-traffic-optimizer', 'learnflex']) {
      const page = await open(`/projects/${slug}`, { viewport: { width: widths[0], height: 400 } });
      const ahead = () => page.locator('#project-problem [data-ahead]').count();
      assert(await ahead() > 3, `${slug}: the problem waits for its color`);
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        for (const id of ['project-problem', 'project-role', 'project-status', 'project-stack']) {
          const tile = page.locator(`#${id}`);
          if (!await tile.count()) continue;
          await tile.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
          await page.waitForTimeout(60);
          const wrong = await tile.evaluate((element) => {
            const edge = element.getBoundingClientRect(), found = [];
            const form = element.querySelector('[data-form]')?.getBoundingClientRect();
            const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
            while (texts.nextNode()) for (const match of texts.currentNode.data.matchAll(/\S+/g)) {
              const range = document.createRange();
              range.setStart(texts.currentNode, match.index);
              range.setEnd(texts.currentNode, match.index + match[0].length);
              const box = range.getBoundingClientRect();
              if (!box.width) continue;
              if (box.right > edge.right - 8 || box.bottom > edge.bottom - 4) found.push(`${match[0]} is cut off`);
              // The corners of its box are empty.
              if (form && Math.hypot((box.left + box.right) / 2 - (form.left + form.right) / 2, (box.top + box.bottom) / 2 - (form.top + form.bottom) / 2) < form.width * .4) found.push(`${match[0]} lies on the form`);
            }
            return found;
          });
          assert.deepEqual(wrong, [], `${slug} ${width}px ${id}`);
        }
      }
      assert.equal(await ahead(), 0, `${slug}: everything read has its color`);
      await page.context().close();
    }
  };
  await Promise.all([sizes([[320, 568], [359, 640], [390, 844], [430, 932], [667, 375], [844, 390]]), sizes([[600, 960], [768, 1024], [1024, 600], [1366, 768], [1920, 1080]]), keys()]);
  await Promise.all([grows('no-preference').then(() => grows('reduce')), story([320, 390, 600]), story([840, 1366, 1920])]);
  console.log('The window for the colors and the story of a project checked');
}

/** The posters of the catalog, the search window, the Resume in tiles and the panel on About. */
async function verifyPosters() {
  await Promise.all(['mouse', 'touch', 'reduced'].map(async (kind) => {
    const touch = kind === 'touch', reduced = kind === 'reduced';
    const context = await browser.newContext({ viewport: touch ? { width: 390, height: 844 } : { width: 1440, height: 900 }, isMobile: touch, hasTouch: touch, reducedMotion: reduced ? 'reduce' : 'no-preference' });
    try {
      await context.addInitScript((key) => sessionStorage.setItem(key, 'true'), introKey);
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (error) => errors.push(String(error)));
      const press = (target, options) => touch ? target.tap(options) : target.click(options);
      const open = async (path) => {
        await page.goto(base + path, { waitUntil: 'load' });
        await page.locator('[data-route-ready=true]').waitFor({ state: 'attached' });
      };

      // A poster: its words stand clear of the form, and no word of a name is broken.
      await open('/projects');
      for (const width of touch ? [320, 360, 390, 430, 599] : [600, 768, 840, 1024, 1295, 1296, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForTimeout(120);
        const faults = await page.locator('main article[data-poster]').evaluateAll((posters) => posters.flatMap((poster) => {
          const art = [...poster.querySelectorAll('[data-form]')].map((form) => form.getBoundingClientRect());
          const words = [];
          const texts = document.createTreeWalker(poster, NodeFilter.SHOW_TEXT);
          while (texts.nextNode()) if (!texts.currentNode.parentElement.closest('[data-decoration], .button')) for (const match of texts.currentNode.data.matchAll(/\S+/g)) {
            const range = document.createRange();
            range.setStart(texts.currentNode, match.index);
            range.setEnd(texts.currentNode, match.index + match[0].length);
            const lines = new Set([...range.getClientRects()].map(({ top }) => Math.round(top)));
            words.push({ word: match[0], box: range.getBoundingClientRect(), broken: lines.size > 1 && !match[0].includes('-') });
          }
          const edge = poster.getBoundingClientRect();
          return words.filter(({ box, broken }) => broken || box.right > edge.right - 4 || art.some((form) => Math.min(form.right, box.right) - Math.max(form.left, box.left) > 1 && Math.min(form.bottom, box.bottom) - Math.max(form.top, box.top) > box.height * .3)).map(({ word, broken }) => `${word}${broken ? ' is broken' : ' is covered or cut off'}`);
        }));
        assert.deepEqual(faults, [], `${kind} ${width}px: the words of the posters`);
        const gaps = await page.locator('main article[data-poster]').evaluateAll((posters) => { const right = Math.max(...posters.map((poster) => poster.getBoundingClientRect().right)); const rows = Map.groupBy(posters, (poster) => Math.round(poster.getBoundingClientRect().top)); return [...rows.values()].filter((row) => Math.max(...row.map((poster) => poster.getBoundingClientRect().right)) < right - 1).length; });
        assert.equal(gaps, 0, `${kind} ${width}px: a row with a gap`);
      }
      await page.setViewportSize(touch ? { width: 390, height: 844 } : { width: 1440, height: 900 });
      // All of it opens the project, also far away from its name.
      const poster = page.locator('main article[data-poster]').nth(1);
      await poster.scrollIntoViewIfNeeded();
      const forms = () => poster.locator('[data-form]').evaluateAll((elements) => elements.map((element) => getComputedStyle(element).clipPath));
      const rest = await forms();
      assert.equal(rest.length, 2);
      if (!touch) {
        await poster.hover({ position: { x: 60, y: 200 } });
        await page.mouse.move(2, 2, { steps: 1 });
        await poster.hover({ position: { x: 80, y: 220 } });
        await page.waitForTimeout(600);
        const turned = await forms();
        assert.equal(turned[0], turned[1], `${kind}: the picture and the line around it turn together`);
        assert.equal(turned[0] !== rest[0], !reduced, `${kind}: the forms turn`);
      }
      const size = await poster.boundingBox();
      await press(poster.getByRole('button'));
      await page.locator('main dialog[open]').waitFor();
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('dialog[open]'));
      await page.waitForTimeout(500);
      await press(poster, { position: { x: size.width - 24, y: size.height - 24 } });
      await page.waitForURL('**/projects/hindsight');
      await page.goBack();
      await page.waitForURL('**/projects');

      // The search: everything has its place, and the keys follow the screen.
      await open('/skills');
      const show = async () => { await press(page.getByRole('button', { name: /search/i }).first()); await page.getByRole('dialog', { name: 'Where to?' }).waitFor(); };
      const field = page.getByRole('combobox', { name: 'Search pages, projects, and actions' });
      const chosen = () => page.locator('dialog[open] [role=option][aria-selected=true]').textContent();
      await show();
      assert.ok(await field.evaluate((element) => element === document.activeElement));
      assert.equal(await page.locator('dialog[open] [role=option]').count(), 21);
      assert.equal(await chosen(), 'Home');
      if (!touch) {
        await page.keyboard.press('ArrowRight');
        assert.equal(await chosen(), 'Projects');
        await page.keyboard.press('ArrowLeft');
        await page.keyboard.press('ArrowDown');
        assert.match(await chosen(), /RepoGrade$/);
        await page.keyboard.press('ArrowDown');
        assert.match(await chosen(), /API Traffic Optimizer$/);
        await page.keyboard.press('ArrowUp');
        await page.keyboard.press('ArrowUp');
        assert.equal(await chosen(), 'Home');
        await page.keyboard.press('ArrowUp');
        assert.ok(await page.locator('dialog[open] [aria-selected=true]').evaluate((element) => { const list = element.closest('[role=listbox]').getBoundingClientRect(), own = element.getBoundingClientRect(); return own.top >= list.top - 1 && own.bottom <= list.bottom + 1; }), 'The last one is on the screen');
      }
      await field.fill('hinds');
      assert.match(await chosen(), /Hindsight/);
      await field.press('Enter');
      await page.waitForURL('**/projects/hindsight');
      await show();
      await field.fill('contact');
      await press(page.locator('dialog[open] [role=option]').first());
      await page.waitForURL('**/contact');
      await show();
      await field.fill('zzzz');
      await page.getByText('Nothing found.').waitFor();
      assert.equal(await page.locator('dialog[open] [role=option]').count(), 0);
      await page.keyboard.press('Escape');

      // The Resume: a tile of a project opens it. Paper has the same text and none of the decoration.
      await open('/resume');
      const project = page.locator('[data-section=projects] > li').first();
      await project.scrollIntoViewIfNeeded();
      const tile = await project.boundingBox();
      await press(project, { position: { x: tile.width - 30, y: 40 } });
      await page.waitForURL('**/projects/repograde');
      await open('/resume');
      await page.emulateMedia({ media: 'print' });
      assert.equal(await page.locator('main [data-screen]:visible, main [data-section] [data-form]:visible').count(), 0, 'Paper has no decoration');
      assert.equal(await page.locator('main [data-section] > :is(li, div)').evaluateAll((items) => items.filter((item) => { const { backgroundColor, borderTopLeftRadius } = getComputedStyle(item); return backgroundColor !== 'rgba(0, 0, 0, 0)' || borderTopLeftRadius !== '0px'; }).length), 0, 'Paper has no tiles');
      assert.ok(await page.locator('main [data-section=projects] ul').first().isVisible(), 'Paper has the features of a project');
      await page.emulateMedia({ media: null });

      // How I build: one is picked at a time, its button grows, and the panel keeps its height.
      await open('/about');
      const panel = page.locator('#about-principles [data-picked]');
      const tabs = panel.getByRole('tab');
      await panel.scrollIntoViewIfNeeded();
      const height = (await panel.boundingBox()).height;
      const looks = new Set();
      for (const index of [1, 3, 2, 0]) {
        await press(tabs.nth(index));
        if (!touch) await page.mouse.move(2, 2);
        await page.waitForTimeout(700);
        assert.equal(await panel.locator('[role=tabpanel]:visible').count(), 1);
        assert.equal(await panel.locator('[role=tabpanel]:visible').getAttribute('aria-labelledby'), await tabs.nth(index).getAttribute('id'));
        const sizes = await tabs.evaluateAll((all) => all.map((tab) => tab.firstElementChild.getBoundingClientRect().width));
        assert.ok(sizes.every((width, at) => at === index || width < sizes[index] * .75), `${kind}: ${sizes}`);
        assert.ok(Math.abs((await panel.boundingBox()).height - height) < 1, `${kind}: the panel keeps its height`);
        looks.add(await panel.evaluate((element) => getComputedStyle(element).backgroundColor));
      }
      assert.equal(looks.size, 4, 'Each has a color of its own');
      if (!touch) {
        await tabs.nth(0).press('ArrowLeft');
        assert.ok(await tabs.nth(3).evaluate((element) => element === document.activeElement && element.getAttribute('aria-selected') === 'true'));
        await page.keyboard.press('Home');
        assert.equal(await tabs.nth(0).getAttribute('aria-selected'), 'true');
      }
      assert.deepEqual(errors, [], kind);
    } finally {
      await context.close();
    }
  }));
  console.log('Posters, search, Resume tiles and How I build checked');
}

/** A tile rises into place once and its form opens with it. Under a mouse the form turns, and nothing looks like a button. */
/** The four middles: the tools on Home, the roadmap, the wall of ideas, and the topics that give Contact other colors. */
async function verifyMiddles() {
  await Promise.all(['mouse', 'touch', 'reduced'].map(async (kind) => {
    const touch = kind === 'touch', reduced = kind === 'reduced';
    const context = await browser.newContext({ viewport: touch ? { width: 390, height: 844 } : { width: 1440, height: 900 }, isMobile: touch, hasTouch: touch, reducedMotion: reduced ? 'reduce' : 'no-preference' });
    try {
      await context.addInitScript((key) => sessionStorage.setItem(key, 'true'), introKey);
      const page = await context.newPage();
      const press = (target) => touch ? target.tap() : target.click();
      const finished = (target) => target.evaluate(async (element) => { await Promise.all(element.getAnimations().filter(({ timeline }) => timeline === document.timeline).map((animation) => animation.finished.catch(() => {}))); });

      // The rows go on their own only while somebody can see them, and stop when asked.
      await page.goto(base + '/', { waitUntil: 'load' });
      const tools = page.locator('.tools-moving');
      const states = () => tools.locator('.tools-row').evaluateAll((rows) => rows.map((row) => row.getAnimations()[0]?.playState ?? 'none'));
      if (!reduced) assert.deepEqual(await states(), Array(3).fill('paused'), `${kind}: below the screen the tools rest`);
      await tools.scrollIntoViewIfNeeded();
      await page.locator('.tools-moving[data-seen-now]').waitFor();
      const button = tools.locator('.tools-pause');
      if (reduced) {
        assert.deepEqual(await states(), Array(3).fill('none'));
        assert.equal(await button.isVisible(), false);
      } else {
        assert.deepEqual(await states(), Array(3).fill('running'), kind);
        // Half of a row is its copy, so the end is the same picture as the start.
        assert.ok(await tools.locator('.tools-row').evaluateAll((rows) => rows.every((row) => Math.abs(row.children[0].getBoundingClientRect().width * 2 - row.getBoundingClientRect().width) < 1 && row.children[0].getBoundingClientRect().width > innerWidth)), `${kind}: a row is long enough`);
        await press(button);
        await page.getByRole('button', { name: 'Let the tools move' }).waitFor();
        assert.deepEqual(await states(), Array(3).fill('paused'));
        await press(button);
        assert.deepEqual(await states(), Array(3).fill('running'));
      }
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${kind}: the rows do not widen the page`);

      // A press anywhere on a tile opens it, and another one closes it.
      await page.goto(base + '/skills', { waitUntil: 'load' });
      const tile = page.locator('[aria-labelledby="roadmap-heading"] .tile').nth(3);
      await tile.scrollIntoViewIfNeeded();
      const before = (await tile.boundingBox()).height;
      const corner = { position: { x: 24, y: before - 24 } };
      await (touch ? tile.tap(corner) : tile.click(corner));
      await page.waitForFunction((element) => element.querySelector('details').open, await tile.elementHandle());
      await page.waitForTimeout(700);
      assert.ok((await tile.boundingBox()).height > before + 40, `${kind}: the tile grows`);
      await tile.locator('summary').press('Enter');
      await page.waitForTimeout(700);
      assert.ok(Math.abs((await tile.boundingBox()).height - before) < 1, `${kind}: the tile is small again`);

      // All of a prototype is its button.
      await page.goto(base + '/projects', { waitUntil: 'load' });
      const prototype = page.locator('#projects-explorations .tile', { has: page.getByRole('button') }).first();
      await prototype.scrollIntoViewIfNeeded();
      const place = await prototype.boundingBox();
      const edge = { position: { x: place.width - 40, y: place.height - 24 } };
      await (touch ? prototype.tap(edge) : prototype.click(edge));
      await page.getByRole('dialog').waitFor();
      await page.keyboard.press('Escape');
      await page.getByRole('dialog').waitFor({ state: 'detached' }).catch(() => page.getByRole('dialog').waitFor({ state: 'hidden' }));
      assert.ok(await prototype.getByRole('button').evaluate((element) => element === document.activeElement), `${kind}: the focus comes back`);

      // Each topic has its own color and form, also when they are picked faster than a form can turn.
      await page.goto(base + '/contact', { waitUntil: 'load' });
      const stage = page.locator('.stage'), form = stage.locator('.stage-form');
      const look = async () => { await finished(stage); await finished(form); return stage.evaluate((element) => `${getComputedStyle(element).backgroundColor} ${getComputedStyle(element.querySelector('.stage-form')).clipPath}`); };
      const looks = [await look()];
      const topics = page.locator('form button[aria-pressed]');
      assert.equal(await topics.count(), 5);
      for (let index = 0; index < 5; index += 1) {
        await press(topics.nth(index));
        assert.equal(await topics.nth(index).getAttribute('aria-pressed'), 'true');
        assert.equal(await stage.locator('.stage-topic[data-on]').count(), 1);
        if (!touch) await page.mouse.move(2, 2);
        looks.push(await look());
      }
      assert.equal(new Set(looks).size, 6, `${kind}: six looks`);
      for (const index of [0, 1, 2, 3]) await topics.nth(index).evaluate((element) => element.click());
      await page.waitForTimeout(900);
      assert.equal(await look(), looks[4], `${kind}: the last one counts`);
    } finally { await context.close(); }
  }));
}

async function verifyTiles() {
  await Promise.all([['/about', '#about-experience', 'mouse'], ['/about', '#about-campus', 'touch'], ['/achievements', '#achievement-hackathons', 'touch'], ['/about', '#about-experience', 'reduced']].map(async ([route, section, kind]) => {
    const touch = kind === 'touch', reduced = kind === 'reduced';
    const context = await browser.newContext({ viewport: touch ? { width: 390, height: 844 } : { width: 1440, height: 900 }, isMobile: touch, hasTouch: touch, reducedMotion: reduced ? 'reduce' : 'no-preference' });
    try {
      await context.addInitScript((key) => {
        sessionStorage.setItem(key, 'true');
        window.opened = [];
        addEventListener('animationstart', ({ animationName, target }) => { if (animationName === 'tile-form') window.opened.push(target); });
      }, introKey);
      const page = await context.newPage();
      await page.goto(base + route, { waitUntil: 'load' });
      const tiles = page.locator(`${section} .tile`);
      const opened = () => tiles.evaluateAll((items) => items.map((item) => window.opened.filter((form) => item.contains(form)).length));
      const count = await tiles.count();
      assert.ok(count > 1 && (await opened()).every((times) => !times), `${route} ${kind}: nothing opens before it is seen`);
      // Just before the tiles, until the script that lets them rise has begun: it marks what is still below.
      if (!reduced) await page.waitForFunction((selector) => {
        const part = document.querySelector(selector);
        scrollTo({ top: part.getBoundingClientRect().top + scrollY - innerHeight * 1.1 + (performance.now() % 2), behavior: 'instant' });
        return part.querySelector('[data-reveal-ready]');
      }, section, { polling: 100 });
      const see = async (index) => {
        for (let step = 0; step < 60; step += 1) {
          const there = await tiles.nth(index).evaluate((tile) => { const { top } = tile.getBoundingClientRect(); if (Math.abs(top - innerHeight * 0.4) < 200) return true; scrollBy({ top: Math.sign(top - innerHeight * 0.4) * 300, behavior: 'instant' }); return false; });
          await page.waitForTimeout(60);
          if (there) return;
        }
        throw new Error(`${route} ${kind}: tile ${index} is not reached`);
      };
      for (let index = 0; index < count; index += 1) await see(index);
      await page.waitForFunction((selector) => !document.querySelector(`${selector} [data-reveal-ready]`), section);
      await see(0);
      await page.waitForTimeout(400);
      assert.deepEqual(await opened(), Array(count).fill(reduced ? 0 : 1), `${route} ${kind}: each form opens once`);
      const form = tiles.first().locator('.tile-form');
      const look = () => form.evaluate((element) => getComputedStyle(element).transform);
      assert.equal(await look(), 'none');
      if (!touch) {
        await tiles.first().hover();
        await page.waitForTimeout(900);
        assert.equal(await look() === 'none', reduced, `${kind}: the form under a mouse`);
      }
      assert.equal(await tiles.first().evaluate((tile) => getComputedStyle(tile).cursor), 'auto');
      assert.equal(await page.locator('.touch-ripple, .touch-state-layer').count(), 0);
    } finally { await context.close(); }
  }));
  // No word of a title breaks in the middle, and none touches a form, at any width.
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  try {
    await context.addInitScript((key) => sessionStorage.setItem(key, 'true'), introKey);
    const page = await context.newPage();
    for (const route of ['/about', '/achievements']) {
      await page.goto(base + route, { waitUntil: 'load' });
      await page.addStyleTag({ content: '[data-later] { content-visibility: visible !important; }' });
      for (const width of [320, 360, 390, 430, 599, 600, 700, 768, 839, 840, 900, 1024, 1199, 1200, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        const wrong = await page.evaluate(() => [...document.querySelectorAll('.tile')].flatMap((tile) => {
          const range = document.createRange(), found = [];
          const form = tile.querySelector('.tile-form')?.getBoundingClientRect();
          const walk = document.createTreeWalker(tile, NodeFilter.SHOW_TEXT);
          while (walk.nextNode()) {
            const node = walk.currentNode;
            if (node.parentElement.closest('.sr-only, .tile-art')) continue;
            for (const { index, 0: word } of node.data.matchAll(/[\p{L}\p{N}]+/gu)) {
              range.setStart(node, index); range.setEnd(node, index + word.length);
              const boxes = [...range.getClientRects()];
              if (new Set(boxes.map(({ top }) => Math.round(top))).size > 1) found.push(`${word} breaks`);
              // The corners of its square are empty.
              if (form && boxes.some((box) => box.right > form.left + form.width * 0.08 && box.left < form.right && box.top < form.bottom - form.height * 0.08 && box.bottom > form.top)) found.push(`${word} is on the form`);
            }
          }
          return found;
        }));
        assert.deepEqual(wrong, [], `${route} at ${width}px`);
      }
    }
  } finally { await context.close(); }
  console.log('Tile checks (forms open once, turn under a mouse, stay still without motion) passed');
}

/** A chip turns into its dialog and back. Filtering goes on from what is on the screen. The path is filled up to the current stage, once. */
async function verifySkillsMotion() {
  for (const kind of ['mouse', 'touch', 'reduced']) {
    const touch = kind === 'touch';
    const moves = kind !== 'reduced';
    const context = await browser.newContext({ viewport: touch ? { width: 390, height: 844 } : { width: 1440, height: 900 }, isMobile: touch, hasTouch: touch, reducedMotion: moves ? 'no-preference' : 'reduce', permissions: ['clipboard-read', 'clipboard-write'] });
    try {
      if (touch) await context.addInitScript(tapsAsInSafari);
      await context.addInitScript((key) => sessionStorage.setItem(key, 'true'), introKey);
      const page = await context.newPage();
      await page.goto(base + '/skills');
      await page.waitForFunction(() => !dispatchEvent(new CustomEvent('portfolio:route-request', { detail: location.pathname, cancelable: true })));

      // Only up to the current stage: the path must not say that anything further is done.
      // Before the filters, because a short list brings the path onto the screen.
      const line = () => page.locator('path[data-stage]').evaluateAll((pieces) => pieces.map((piece) => {
        const { strokeDasharray } = getComputedStyle(piece);
        return strokeDasharray === 'none' ? null : Math.round(parseFloat(strokeDasharray)) / 100;
      }));
      const stages = await page.locator('path[data-stage]').evaluateAll((items) => items.map((item) => item.dataset.stage));
      const current = stages.lastIndexOf('learning');
      const filled = (value) => stages.map((_, index) => index <= current ? value : null);
      assert.deepEqual(await line(), filled(moves ? 0 : 1), `${kind}: the path before it is seen`);

      const chip = page.locator('#skill-groups button', { hasText: 'TypeScript' });
      const dialog = await chip.evaluate(async (element) => {
        scrollTo({ top: element.getBoundingClientRect().top + scrollY - innerHeight / 2, behavior: 'instant' });
        const edges = ({ left, top, right, bottom }) => [left, top, right, bottom];
        const start = edges(element.getBoundingClientRect());
        const box = () => document.querySelector('.m3-dialog');
        const settled = () => Promise.all(box().getAnimations({ subtree: true }).map(({ finished }) => finished));
        /** How far the edges of the dialog are from those of the chip at one end of its motion. */
        const distance = (end) => {
          const running = box().getAnimations({ subtree: true });
          running.forEach((animation) => { animation.pause(); animation.currentTime = end ? animation.effect.getComputedTiming().endTime - 0.01 : 0; });
          const edge = edges(box().getBoundingClientRect());
          running.forEach((animation) => animation.play());
          return Math.max(...edge.map((value, index) => Math.abs(value - start[index])));
        };
        element.focus();
        element.click();
        await null;
        const opens = distance(false);
        const grows = 'grow' in box().dataset;
        await settled();
        const away = getComputedStyle(element.closest('li')).opacity;
        const link = box().querySelector('a').getBoundingClientRect();
        box().querySelector('.m3-icon-button').click();
        await null;
        const closes = distance(true);
        await settled();
        await new Promise((resolve) => setTimeout(resolve, 300));
        return { opens, grows, away, closes, gone: !box(), back: getComputedStyle(element.closest('li')).opacity, focused: document.activeElement === element, link: link.top + link.height / 2 };
      });
      assert.deepEqual([dialog.grows, dialog.away, dialog.gone, dialog.back, dialog.focused], [moves, moves ? '0' : '1', true, '1', true], `${kind}: the chip is the dialog: ${JSON.stringify(dialog)}`);
      if (moves) assert.ok(dialog.opens <= 1 && dialog.closes <= 1, `${kind}: the dialog starts and ends as the chip: ${JSON.stringify(dialog)}`);

      // The second click of a double click must not close the dialog again or press what is under it by then, here a link.
      await chip.evaluate((element, link) => { const { top, height } = element.getBoundingClientRect(); scrollTo({ top: scrollY + top + height / 2 - link, behavior: 'instant' }); }, dialog.link);
      const { x, y, width, height } = await chip.boundingBox();
      await page.mouse.move(x + width / 2, y + height / 2);
      // Nobody waits for the first click to be answered.
      const presses = [];
      for (const clickCount of [1, 2]) {
        if (touch) presses.push(page.touchscreen.tap(x + width / 2, y + height / 2));
        else presses.push(page.mouse.down({ clickCount }), page.mouse.up({ clickCount }));
        await page.waitForTimeout(80);
      }
      await Promise.all(presses);
      await page.waitForTimeout(600);
      assert.deepEqual([new URL(page.url()).pathname, await page.locator('.m3-dialog[open]').count()], ['/skills', 1], `${kind}: a double click opens the dialog and nothing else`);
      await page.keyboard.press('Escape');
      await page.locator('.m3-dialog').waitFor({ state: 'detached' });

      const filtering = await page.evaluate(async () => {
        const list = document.querySelector('#skill-groups');
        scrollTo({ top: list.getBoundingClientRect().top + scrollY - 160, behavior: 'instant' });
        const pick = (name) => [...document.querySelectorAll('[role=group] button, dialog fieldset button')].find((button) => button.textContent.trim() === name).click();
        const running = () => document.getAnimations().filter(({ id }) => id === 'item-motion');
        const hold = (time) => running().forEach((animation) => { if (animation.playState !== 'paused' || time) { animation.pause(); animation.currentTime = Math.min(time, animation.effect.getComputedTiming().endTime - 0.01); } });
        const pause = () => new Promise((resolve) => setTimeout(resolve, 30));
        /** What can be seen, and where. */
        const look = () => new Map([...list.querySelectorAll('[data-motion-item]'), ...document.querySelectorAll(':has(> #skill-groups) ~ *, footer')].flatMap((item) => {
          const box = item.getBoundingClientRect();
          if (!box.width || getComputedStyle(item).opacity < 0.03 || box.top > innerHeight || box.bottom < 0) return [];
          return [[item, [box.left, box.top, box.right, box.bottom]]];
        }));
        let moved = 0;
        let most = 0;
        for (const time of [60, 160]) for (const [from, to] of [['All categories', 'Databases'], ['Databases', 'All categories'], ['Backend', 'Databases'], ['CS fundamentals', 'Backend']]) {
          pick('All categories');
          await pause();
          running().forEach((animation) => animation.finish());
          await pause();
          pick(from);
          await null;
          hold(time);
          await pause();
          const before = look();
          pick(to);
          await null;
          most = Math.max(most, running().length);
          hold(0);
          const after = new Map([...before.keys()].map((item) => [item, item.getBoundingClientRect()]));
          for (const [item, edges] of before) {
            const { left, top, right, bottom } = after.get(item);
            moved = Math.max(moved, ...edges.map((edge, index) => Math.abs(edge - [left, top, right, bottom][index])));
          }
          running().forEach((animation) => animation.finish());
          await pause();
        }
        pick('All categories');
        await pause();
        running().forEach((animation) => animation.finish());
        await pause();
        const items = [...list.querySelectorAll('[data-motion-item]')];
        return { moved, most, left: items.filter((item) => item.hidden || item.inert || item.dataset.leaving !== undefined || item.style.position).length };
      });
      assert.equal(filtering.left, 0, `${kind}: nothing is left of the items that were gone`);
      if (moves) assert.ok(filtering.most > 10 && filtering.moved <= 1.5, `${kind}: filtering starts from what is on the screen: ${JSON.stringify(filtering)}`);
      else assert.equal(filtering.most, 0, 'Without motion the list just changes');

      await page.locator('li[data-stage]').first().evaluate((stage) => scrollTo({ top: stage.getBoundingClientRect().top + scrollY - 200, behavior: 'instant' }));
      await page.waitForTimeout(1100);
      assert.deepEqual(await line(), filled(1), `${kind}: the path, once seen`);

      const slide = (index) => page.locator('main [role=tab]').nth(index).evaluate(async (tab) => {
        tab.click();
        await null;
        const animation = document.getAnimations().find(({ effect }) => effect.target?.parentElement?.role === 'tabpanel' && effect.getKeyframes()[0].translate);
        return animation?.effect.getKeyframes()[0].translate ?? null;
      });
      assert.deepEqual([await slide(2), await slide(1)], moves ? ['32px', '-32px'] : [null, null], `${kind}: a sample comes from the side of its tab`);
      const copy = page.locator('main [role=tabpanel]:not([hidden]) button:has(.m3-swap)');
      await copy.click();
      await page.locator('main .m3-swap[data-on]').waitFor();
      await page.locator('main .m3-swap:not([data-on])').waitFor();

      const plain = page.locator('#skill-groups li > span').first();
      await plain.scrollIntoViewIfNeeded();
      if (touch) await plain.tap(); else await plain.hover();
      assert.equal(await plain.evaluate((element) => element.getAnimations({ subtree: true }).length + element.querySelectorAll('.touch-ripple, .touch-state-layer').length), 0, 'A skill without projects stays still');
    } finally { await context.close(); }
  }
  console.log('Skills motion (chip and dialog, filtering halfway, path, samples) checked');
}

/** Home's carousel: its sizes fill the row at every width, and a finger, the mouse, the buttons and the keys all bring a project to the front. */
async function verifyCarousel() {
  const open = async (options) => {
    const context = await browser.newContext(options);
    await context.addInitScript((key) => {
      try { sessionStorage.setItem(key, 'true'); } catch { /* a page without scripts */ }
      window.shifts = [];
      new PerformanceObserver((list) => list.getEntries().forEach((entry) => { if (!entry.hadRecentInput) window.shifts.push(entry.value); })).observe({ type: 'layout-shift' });
    }, introKey);
    const page = await context.newPage();
    page.setDefaultTimeout(10_000);
    page.on('pageerror', (error) => failures.push(`The carousel: ${error.message}`));
    await page.goto(base, { waitUntil: 'load' });
    if (options.javaScriptEnabled !== false) await page.locator('[data-route-ready=true]').waitFor({ state: 'attached' });
    return page;
  };
  const middle = (page) => page.locator('[data-carousel]').evaluate((list) => list.scrollIntoView({ block: 'center', behavior: 'instant' })).then(() => page.waitForTimeout(900));
  // Until the row has not moved for a moment.
  const rest = (page) => page.locator('[data-carousel]').evaluate((list) => new Promise((resolve) => {
    let [left, since] = [list.scrollLeft, performance.now()];
    const wait = () => {
      if (list.scrollLeft !== left) [left, since] = [list.scrollLeft, performance.now()];
      if (performance.now() - since > 250) resolve(); else requestAnimationFrame(wait);
    };
    wait();
  }));
  // What can be seen of the items from left to right, and what is wrong with it.
  const look = (page) => page.locator('[data-carousel]').evaluate((list) => {
    const row = list.parentElement.getBoundingClientRect();
    const items = [...list.children];
    const front = items.findIndex((item) => item.hasAttribute('data-front'));
    const wrong = [];
    const seen = items.flatMap((item, index) => {
      const [box, card] = ['window', 'card'].map((part) => item.querySelector(`[data-carousel-part=${part}]`).getBoundingClientRect());
      const [left, right] = [Math.max(box.left, card.left) - row.left, Math.min(box.right, card.right) - row.left];
      if (right < 1 || left > row.width - 1) return [];
      const words = item.querySelector('h3 .carousel-letters');
      const range = document.createRange();
      range.selectNodeContents(words);
      const text = range.getBoundingClientRect();
      if (words.checkVisibility({ opacityProperty: true }) && text.bottom <= card.bottom + 1 && (text.left - row.left < left || text.right - row.left > right)) wrong.push(`${words.textContent} is cut off`);
      if (index === front && (text.bottom > card.bottom || text.top < card.top + 30)) wrong.push(`no room for ${words.textContent}`);
      return [{ index, left, right }];
    });
    return { front, slug: items[front]?.querySelector('[data-project]').dataset.project, width: row.width, count: items.length, seen, sizes: seen.map(({ left, right }) => Math.round(right - left)), wrong };
  });
  const fills = ({ width, front, seen, sizes, wrong }, where) => {
    const gaps = seen.slice(1).map(({ left }, at) => left - seen[at].right);
    const full = Math.abs(seen[0].left) <= 1 && Math.abs(seen.at(-1).right - width) <= 1 && gaps.every((gap) => Math.abs(gap - 8) <= 1);
    if (!full || wrong.length || Math.max(...sizes) !== sizes[seen.findIndex(({ index }) => index === front)]) failures.push(`The carousel ${where}: ${[JSON.stringify(sizes), `gaps ${gaps.map(Math.round)}`, `front ${front}`, ...wrong].join(', ')}`);
  };
  const go = async (page, place) => {
    await page.locator('[data-carousel]').evaluate((list, place) => list.scrollTo({ left: place * (list.children[0].offsetWidth + 8), behavior: 'instant' }), place);
    await rest(page);
  };
  const sizes = async (all) => {
    const page = await open({ viewport: { width: all[0], height: 900 } });
    for (const width of all) {
      await page.setViewportSize({ width, height: 900 });
      await middle(page);
      for (const place of [0, 3, 7]) {
        await go(page, place);
        const seen = await look(page);
        fills(seen, `at ${width}px`);
        assert.equal(seen.front, place, `${width}px: the project in front`);
      }
    }
    // Every filter fills the same row, and the page keeps its height.
    const chips = page.locator('.home-project-filters button');
    const height = () => page.locator('#selected-projects').evaluate((section) => section.offsetHeight);
    const before = await height();
    await page.evaluate(() => { window.shifts = []; });
    // A card that stays is the same one, so its picture is there at once.
    const kept = page.locator('[data-carousel] [data-project=playhub][data-part=panel]');
    await kept.evaluate((card) => { card.dataset.kept = ''; });
    await chips.nth(1).click();
    assert.equal(await kept.getAttribute('data-kept'), '', 'the card stays');
    for (let at = (await chips.count()) - 1; at >= 0; at -= 1) {
      await chips.nth(at).click();
      await page.waitForTimeout(700);
      const seen = await look(page);
      fills(seen, `with filter ${at}`);
      assert.equal(seen.count, Number(await chips.nth(at).locator('span').last().textContent()));
      assert.deepEqual([await height(), await page.locator('[aria-controls=project-carousel]').count()], [before, seen.count > 1 ? 2 : 0], `filter ${at}`);
    }
    assert.deepEqual(await page.evaluate(() => window.shifts), [], 'layout shifts after a filter');
    await page.context().close();
  };
  const front = async (page) => { await rest(page); return (await look(page)).front; };
  /** Where to press an item: this many after the one in front. */
  const piece = async (page, after) => { const { seen, front } = await look(page); const at = seen.findIndex(({ index }) => index === front) + after; const box = await page.locator('[data-carousel]').evaluate((list) => ({ left: list.parentElement.getBoundingClientRect().left, top: list.getBoundingClientRect().top })); return [box.left + (seen[at].left + seen[at].right) / 2, box.top + 90]; };
  const opens = async (page, slug, press) => {
    // The address changes first, the page a moment later. While it changes, nothing can be pressed.
    const there = (path) => page.waitForFunction((path) => location.pathname === path && (path === '/') === Boolean(document.querySelector('[data-carousel]')) && !document.documentElement.dataset.routeTransition && document.activeElement?.matches('main h1'), path);
    await press();
    await there(`/projects/${slug}`);
    assert.equal(await page.locator('main [style*="view-transition-name"]').count(), 0);
    await page.goBack();
    await there('/');
    await page.waitForTimeout(700);
    const now = await look(page);
    assert.equal(now.slug, slug, 'the same project is in front on the way back');
    fills(now, 'on the way back');
  };
  const mouse = async () => {
    const page = await open({ viewport: { width: 1440, height: 900 } });
    await middle(page);
    const [previous, next] = [page.getByRole('button', { name: 'Previous project' }), page.getByRole('button', { name: 'Next project' })];
    const click = async (button) => { const { x, y, width, height } = await button.boundingBox(); await page.mouse.click(x + width / 2, y + height / 2); };
    assert.deepEqual([await previous.getAttribute('aria-disabled'), await next.getAttribute('aria-disabled')], ['true', null]);
    for (let press = 0; press < 3; press += 1) await click(next);
    assert.equal(await front(page), 3, 'three quick presses');
    await click(next);
    await page.waitForTimeout(60);
    for (let press = 0; press < 2; press += 1) await click(previous);
    assert.equal(await front(page), 2, 'the other way while it moves');
    // A strip comes to the front. The next press opens it.
    await page.mouse.click(...await piece(page, 2));
    assert.deepEqual([await front(page), new URL(page.url()).pathname], [4, '/'], 'a press on the second strip');
    await page.mouse.click(...await piece(page, 1));
    assert.deepEqual([await front(page), new URL(page.url()).pathname], [5, '/'], 'a press on the first strip');
    await opens(page, 'learnflex', async () => page.mouse.click(...await piece(page, 0)));
    for (let press = 0; press < 6; press += 1) await click(next);
    assert.deepEqual([await front(page), await next.getAttribute('aria-disabled')], [7, 'true'], 'at the end');
    assert.ok(await previous.evaluate((button) => button.matches('.m3-icon-button--filled.m3-icon-button--wide')), 'the way back is the main one now');
    await page.context().close();
  };
  const keys = async () => {
    const page = await open({ viewport: { width: 1440, height: 900 } });
    await middle(page);
    const focused = () => page.evaluate(() => document.activeElement.closest('[data-carousel]') ? document.activeElement.pathname : document.activeElement.ariaLabel);
    await page.locator('.home-project-filters button').last().focus();
    await page.keyboard.press('Tab');
    assert.deepEqual([await focused(), await front(page)], ['/projects/repograde', 0]);
    for (const [key, at, path] of [['ArrowRight', 1, '/projects/hindsight'], ['Tab', 2, '/projects/playhub'], ['ArrowLeft', 1, '/projects/hindsight'], ['End', 7, '/projects/meetos'], ['Home', 0, '/projects/repograde']]) {
      await page.keyboard.press(key);
      assert.deepEqual([await front(page), await focused()], [at, path], key);
    }
    for (let press = 0; press < 5; press += 1) await page.keyboard.press('ArrowRight');
    assert.deepEqual([await front(page), await focused()], [5, '/projects/learnflex'], 'rapid keys');
    await opens(page, 'learnflex', () => page.keyboard.press('Enter'));
    await page.locator('[data-carousel] a').last().focus();
    await page.keyboard.press('Tab');
    assert.equal(await focused(), 'Previous project');
    for (let press = 0; press < 9; press += 1) await page.keyboard.press('Enter');
    assert.deepEqual([await front(page), await focused()], [0, 'Previous project'], 'a button keeps the focus when there is nothing left to press');
    await page.context().close();
  };
  const finger = async () => {
    const page = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await middle(page);
    const client = await page.context().newCDPSession(page);
    const start = (await piece(page, 0))[1] + 100;
    const swipe = async (x, y, steps = 12) => {
      const from = { x: x < 0 ? 340 : 50, y: start };
      await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] });
      for (let step = 1; step <= steps; step += 1) {
        await page.waitForTimeout(12);
        await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from.x + x * step / steps, y: from.y + y * step / steps }] });
      }
      // Without this pause the browser never ends a simulated scroll, and nothing snaps.
      await page.waitForTimeout(150);
      await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.waitForTimeout(100);
    };
    await swipe(-200, 0);
    assert.equal(await front(page), 1, 'a swipe');
    await swipe(-290, 0, 4);
    assert.equal(await front(page), 2, 'a fast one stops at the next project too');
    await swipe(60, 0);
    assert.equal(await front(page), 2, 'a short one changes nothing');
    await swipe(200, 0);
    assert.equal(await front(page), 1, 'a swipe back');
    const top = await page.evaluate(() => scrollY);
    await swipe(0, -140);
    assert.ok(await page.evaluate(() => scrollY) > top + 80, 'the page scrolls below a finger that moves up');
    assert.equal(await front(page), 1);
    await middle(page);
    await page.touchscreen.tap(...await piece(page, 1));
    assert.deepEqual([await front(page), new URL(page.url()).pathname], [2, '/'], 'a tap on the small one');
    await opens(page, 'playhub', async () => page.touchscreen.tap(...await piece(page, 0)));
    assert.deepEqual(await page.evaluate(() => window.shifts), [], 'layout shifts');
    await page.context().close();
  };
  const still = async () => {
    for (const options of [{ reducedMotion: 'reduce' }, { javaScriptEnabled: false }]) for (const width of [390, 1440]) {
      const where = `${JSON.stringify(options)} ${width}px`;
      const page = await open({ viewport: { width, height: 900 }, ...options });
      const list = page.locator('[data-carousel]');
      await list.scrollIntoViewIfNeeded();
      const boxes = await list.locator('[data-carousel-part=card]').evaluateAll((cards) => cards.map((card) => { const { width, height, top } = card.getBoundingClientRect(); return [width, height, top].map(Math.round).join(); }));
      assert.deepEqual([boxes.length, new Set(boxes).size], [8, 1], `${where}: all in one size`);
      assert.equal(await list.evaluate((list) => [...list.querySelectorAll('.carousel-words > *, [data-carousel-part=shown]')].filter((element) => !element.checkVisibility({ opacityProperty: true }) || getComputedStyle(element).scale !== 'none').length), 0, `${where}: every project has its words`);
      if (options.reducedMotion) {
        assert.equal(await list.evaluate((list) => list.getAnimations({ subtree: true }).length), 0, where);
        await middle(page);
        await page.getByRole('button', { name: 'Next project' }).click();
        await page.waitForTimeout(50);
        assert.equal(await list.evaluate((list) => Math.round(list.scrollLeft - list.children[0].offsetWidth)), 8, `${where}: at once`);
      }
      await page.context().close();
    }
  };
  const run = (checks) => Promise.all(Object.entries(checks).map(([name, check]) => check().catch((error) => failures.push(`The carousel, ${name}: ${error.message}`))));
  await run({ mouse, keys, finger });
  await run({ still, narrow: () => sizes([320, 360, 390, 479, 599, 600]), wide: () => sizes([768, 839, 840, 1024, 1200, 1440, 1920]) });
  console.log('The carousel checked');
}

/** Every skill is a form that its words never leave. It turns under the mouse, with the focus and under a finger, one at a time, and the dialog comes out of it. */
async function verifySkillWall() {
  const open = async (options) => {
    const context = await browser.newContext(options);
    await context.addInitScript((key) => sessionStorage.setItem(key, 'true'), introKey);
    const page = await context.newPage();
    await page.goto(base + '/skills', { waitUntil: 'load' });
    await page.locator('[data-route-ready=true]').waitFor({ state: 'attached' });
    return page;
  };
  const sizes = async () => {
    // As high as the wall, because only what is on the screen can be hit.
    const page = await open({ viewport: { width: 1440, height: 5400 }, reducedMotion: 'reduce' });
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 360, 390, 479, 480, 600, 768, 839, 840, 1024, 1200, 1440]) {
      await page.setViewportSize({ width, height: 5400 });
      await page.waitForTimeout(150);
      const wrong = await page.locator('#skill-groups').evaluate((wall) => [...wall.querySelectorAll('li, header')].flatMap((tile) => {
        const form = tile.querySelector('[data-form]');
        const { width, height } = tile.getBoundingClientRect();
        const texts = document.createTreeWalker(form.nextElementSibling, NodeFilter.SHOW_TEXT);
        const found = Math.abs(width - height) > 1 ? [`${tile.textContent} is ${width} by ${height}`] : [];
        while (texts.nextNode()) {
          const range = document.createRange();
          range.selectNodeContents(texts.currentNode);
          const small = parseFloat(getComputedStyle(texts.currentNode.parentElement).fontSize) < 12;
          const outside = texts.currentNode.data.trim() && [...range.getClientRects()].some(({ left, right, top, height }) => [left, right].some((x) => [0.2, 0.8].some((share) => !document.elementsFromPoint(x, top + height * share).includes(form))));
          if (small || outside) found.push(`${texts.currentNode.data.trim()} ${small ? 'is too small' : 'leaves its form'}`);
        }
        return found;
      }));
      if (wrong.length) failures.push(`The wall of skills at ${width}px: ${wrong.join(', ')}`);
    }
    await page.context().close();
  };
  const motion = async (kind) => {
    const touch = kind === 'touch';
    const moves = kind !== 'reduced';
    const page = await open({ viewport: touch ? { width: 390, height: 844 } : { width: 1440, height: 900 }, isMobile: touch, hasTouch: touch, reducedMotion: moves ? 'no-preference' : 'reduce' });
    const turned = () => page.locator('#skill-groups [data-change]').evaluateAll((forms) => forms.filter((form) => form.getAnimations().length).map((form) => form.closest('button').ariaLabel.split(',')[0]));
    const rest = () => page.waitForFunction(() => ![...document.querySelectorAll('#skill-groups [data-change]')].some((form) => form.getAnimations().length));
    const button = (name) => page.locator(`#skill-groups button[aria-label^="${name},"]`);
    const middle = async (name) => { const { x, y, width, height } = await button(name).boundingBox(); return [x + width / 2, y + height / 2]; };
    await button('Next.js').evaluate((element) => scrollTo({ top: element.getBoundingClientRect().top + scrollY - innerHeight / 2, behavior: 'instant' }));
    await page.waitForTimeout(300);
    if (touch) {
      const client = await page.context().newCDPSession(page);
      const [x, y] = await middle('Next.js');
      await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      // It has to rest there for 80 ms: until then it may begin a scroll.
      await page.waitForTimeout(130);
      assert.deepEqual(await turned(), ['Next.js'], 'a finger turns the form');
      // The finger scrolls on: nothing opens, and the form comes back.
      for (let step = 1; step < 8; step += 1) { await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - step * 20 }] }); await page.waitForTimeout(16); }
      await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await rest();
      assert.equal(await page.locator('.m3-dialog[open]').count(), 0);
    } else {
      const [next, react] = [await middle('Next.js'), await middle('React')];
      await page.mouse.move(next[0], next[1]);
      await page.mouse.move(next[0] + 6, next[1], { steps: 2 });
      assert.deepEqual(await turned(), moves ? ['Next.js'] : [], `${kind}: the mouse on a skill`);
      await page.mouse.move(react[0], react[1], { steps: 3 });
      await page.waitForTimeout(700);
      assert.deepEqual(await turned(), moves ? ['React'] : [], `${kind}: only the one under the mouse`);
      for (let pass = 0; pass < 8; pass += 1) await page.mouse.move(...(pass % 2 ? react : next), { steps: 2 });
      await page.mouse.move(4, 300);
      await rest();
      await page.mouse.move(next[0], 300);
      await rest();
      // The wall scrolls past below a mouse that lies still.
      await page.evaluate(() => scrollBy({ top: 200, behavior: 'instant' }));
      await page.waitForTimeout(150);
      assert.deepEqual(await turned(), [], `${kind}: scrolling alone turns nothing`);
      await page.evaluate(() => scrollBy({ top: -200, behavior: 'instant' }));
      await page.mouse.move(4, 300);
      await button('React').focus();
      await page.keyboard.press('Tab');
      await page.waitForTimeout(700);
      assert.deepEqual(await turned(), moves ? ['Next.js'] : [], `${kind}: the focus turns the form`);
    }
    // Out of the form, and back into it also when it is closed halfway.
    const dialog = await button('Next.js').evaluate(async (element) => {
      const clip = () => { const dialog = document.querySelector('.m3-dialog'); return dialog ? getComputedStyle(dialog).clipPath.slice(0, 7) : 'gone'; };
      const wait = (time) => new Promise((resolve) => setTimeout(resolve, time));
      // How long that takes depends on the computer. That it ends there does not.
      const at = async (end) => { for (let time = 0; clip() !== end && time < 5000; time += 25) await wait(25); return clip(); };
      element.click();
      await null;
      const seen = [clip(), await at('none')];
      document.querySelector('.m3-dialog .m3-icon-button').click();
      await null;
      seen.push(clip());
      await at('gone');
      element.click();
      await wait(80);
      document.querySelector('.m3-dialog').close();
      await wait(40);
      element.click();
      await wait(80);
      seen.push(await at('none'));
      document.querySelector('.m3-dialog').close();
      return [...seen, await at('gone')];
    });
    assert.deepEqual(dialog, moves ? ['polygon', 'none', 'polygon', 'none', 'gone'] : ['none', 'none', 'none', 'none', 'gone'], `${kind}: the dialog and the form`);
    await page.context().close();
  };
  // On a phone the skills that are not on the screen rest behind the dialog, and nothing moves when they come back.
  const behind = async () => {
    const page = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const all = (state) => page.waitForFunction((here) => [...document.querySelectorAll('#skill-groups [data-later]')].every((part) => part.dataset.here === here), state, { timeout: 8000 });
    await all('');
    await page.evaluate(() => { window.moved = []; new PerformanceObserver((list) => window.moved.push(...list.getEntries().map(({ value }) => value))).observe({ type: 'layout-shift' }); });
    await page.locator('#skill-groups button').last().tap();
    await page.locator('.m3-dialog[open]').waitFor();
    const { rest, seen } = await page.evaluate(() => {
      const parts = [...document.querySelectorAll('#skill-groups [data-later]:not([hidden])')];
      const onScreen = parts.filter((part) => { const { top, bottom } = part.getBoundingClientRect(); return bottom > 0 && top < innerHeight; });
      return { rest: parts.filter(({ dataset }) => dataset.here === 'resting').length, seen: onScreen.map(({ dataset }) => dataset.here) };
    });
    assert(rest > 10, `only ${rest} skills rest behind the dialog`);
    assert(seen.length && seen.every((here) => here === ''), 'what is on the screen stays there');
    await page.keyboard.press('Escape');
    await all('');
    for (const part of [0, .6, 0, 1]) { await page.evaluate((share) => scrollTo({ top: share * document.documentElement.scrollHeight, behavior: 'instant' }), part); await page.waitForTimeout(150); }
    assert.deepEqual(await page.evaluate(() => window.moved), [], 'nothing moves when the skills come back');
    await page.context().close();
  };
  await Promise.all([sizes(), behind(), ...['mouse', 'touch', 'reduced'].map(motion)]);
  console.log('The wall of skills completed');
}

/** The forms of the levels grow once and in order, and new numbers only change them. A tap on a section marks only that one. The calendar comes in once, and a marked day has its tooltip. */
async function verifyAchievementsMotion() {
  for (const kind of ['mouse', 'touch', 'reduced']) {
    const touch = kind === 'touch';
    const moves = kind !== 'reduced';
    const context = await browser.newContext({ viewport: touch ? { width: 390, height: 844 } : { width: 1440, height: 900 }, isMobile: touch, hasTouch: touch, reducedMotion: moves ? 'no-preference' : 'reduce', serviceWorkers: 'block' });
    try {
      await context.addInitScript((key) => {
        sessionStorage.setItem(key, 'true');
        const panel = () => document.querySelector('[data-leetcode]');
        const number = (element) => Number(element.textContent);
        window.coding = {
          /** The levels whose form has grown, in this order. */
          grown: [],
          wrong: [],
          moved: [],
          total: () => number(panel().querySelector('#leetcode-total')),
          counts: () => [...panel().querySelectorAll('li strong')].map(number),
          sides: () => [...panel().querySelectorAll('li [data-form]')].map((form) => form.offsetWidth),
        };
        addEventListener('transitionstart', ({ target, propertyName }) => {
          if (propertyName === 'scale' && target.matches('[data-level] > span')) coding.grown.push(target.parentElement.dataset.level);
        }, true);
        new PerformanceObserver((list) => {
          // The forms are as large as their numbers, and this test changes those a lot.
          for (const { sources } of list.getEntries()) coding.moved.push(...sources.filter(({ node }) => node?.closest?.('[data-leetcode], [data-year]') && !node.closest('[data-leetcode] ul, #leetcode-total')).map(({ node }) => node.outerHTML.slice(0, 80)));
        }).observe({ type: 'layout-shift', buffered: true });
        const watch = () => {
          requestAnimationFrame(watch);
          if (panel()?.querySelector('li') && coding.total() !== coding.counts().reduce((sum, count) => sum + count)) coding.wrong.push(coding.total());
        };
        watch();
      }, introKey);
      const page = await context.newPage();
      const stats = await (await context.request.get(base + '/api/coding-stats')).json();
      const solve = (easy, medium, hard) => { stats.leetcode = { source: 'live', fetchedAt: new Date().toISOString(), patterns: [], ...stats.leetcode, easy: { count: easy }, medium: { ...stats.leetcode?.medium, count: medium }, hard: { count: hard } }; };
      solve(300, 200, 40);
      await page.route('**/api/coding-stats', (route) => route.fulfill({ json: stats }));
      await page.goto(base + '/achievements');
      await page.waitForFunction(() => !dispatchEvent(new CustomEvent('portfolio:route-request', { detail: location.pathname, cancelable: true })));
      const place = (selector, top) => page.locator(selector).evaluate((element, top) => scrollTo({ top: element.getBoundingClientRect().top + scrollY - top, behavior: 'instant' }), top);

      await page.waitForFunction(() => document.querySelector('[data-leetcode]') && coding.total() === 540, null, { timeout: 8000 });
      await place('[data-leetcode]', 90);
      await page.waitForFunction(() => !document.querySelector('[data-leetcode] [data-seen="false"]') && !document.querySelector('[data-leetcode]').getAnimations({ subtree: true }).length);
      const grown = moves ? ['easy', 'medium', 'hard'] : [];
      assert.deepEqual(await page.evaluate(() => coding.grown), grown, `${kind}: every form grows once, one after the other`);
      /** Twice as many solved are twice the area, and the smallest form still holds its number. */
      const large = async (counts) => {
        const sides = await page.evaluate(() => coding.sides());
        const shares = counts.map((count) => Math.max(.42, Math.sqrt(count / Math.max(...counts))));
        assert.ok(sides.every((side, index) => Math.abs(side - sides[0] * shares[index]) <= 1.5), `${kind}: ${sides} for ${counts}`);
      };
      await large([300, 200, 40]);

      solve(310, 205, 40);
      await page.evaluate(() => dispatchEvent(new Event('online')));
      await page.waitForFunction(() => coding.total() === 555);
      await page.waitForTimeout(700);
      await large([310, 205, 40]);
      assert.deepEqual(await page.evaluate(() => [coding.grown, coding.wrong, document.querySelectorAll('[data-leetcode] [data-roll]').length]), [grown, [], 0], `${kind}: new numbers do not replay the entrance, and the total is always the real one`);

      const link = page.locator('main nav [data-nav-pill]').last();
      const marked = () => page.evaluate(() => document.querySelector('main nav [aria-current]').dataset.navPill);
      await page.evaluate(() => {
        window.marks = [];
        const look = () => { const { navPill } = document.querySelector('main nav [aria-current]').dataset; if (marks.at(-1) !== navPill) marks.push(navPill); requestAnimationFrame(look); };
        look();
      });
      const target = await link.getAttribute('data-nav-pill');
      for (let press = 1; press <= 2; press += 1) {
        if (touch) await link.tap(); else await link.click();
        await page.waitForTimeout(1300);
        const passed = await page.evaluate(() => marks.splice(0));
        assert.deepEqual([passed.length, passed.at(-1)], [press === 1 ? 2 : 1, target], `${kind}: a section link goes straight to its section, press ${press}: ${passed}`);
      }
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      await page.waitForTimeout(150);
      assert.notEqual(await marked(), target, `${kind}: after that the mark follows the page again`);

      // The link has already shown the calendar.
      await page.reload();
      await page.waitForFunction(() => !dispatchEvent(new CustomEvent('portfolio:route-request', { detail: location.pathname, cancelable: true })));
      await verifyYear(page, kind);

      assert.deepEqual(await page.evaluate(() => coding.moved), [], `${kind}: nothing in the numbers or the year shifts`);
    } finally { await context.close(); }
  }
  console.log('Achievements motion (forms, new numbers, section links, calendar) checked');
}

/** The months grow with what happened in them and stand in their panel. The days come in as one wave, and a marked one has its tooltip. */
async function verifyYear(page, kind) {
  const touch = kind === 'touch';
  const moves = kind !== 'reduced';
  const place = (top) => page.locator('[data-heatmap]').evaluate((element, top) => scrollTo({ top: element.getBoundingClientRect().top + scrollY - top, behavior: 'instant' }), top);
  await page.evaluate(() => {
    window.waves = 0;
    const chart = document.querySelector('[data-heatmap]');
    const { animate } = chart;
    chart.animate = (...given) => { waves += 1; return animate.apply(chart, given); };
  });
  for (let visit = 1; visit <= 2; visit += 1) {
    await place(1500);
    await page.waitForTimeout(150);
    await place(260);
    await page.waitForFunction(() => {
      const chart = document.querySelector('[data-heatmap]');
      return getComputedStyle(chart.querySelector('svg')).opacity === '1' && !chart.getAnimations().length && chart.querySelector('path');
    });
  }
  assert.equal(await page.evaluate(() => waves), moves ? 1 : 0, `${kind}: the weeks come in as one wave, once`);
  assert.ok(await page.locator('[data-heatmap] svg > *').count() <= 10, 'No element for each day');

  await page.locator('[data-year] ol').evaluate((months) => months.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForFunction(() => !document.querySelector('[data-year] ol[data-seen="false"]') && !document.querySelector('[data-year] ol').getAnimations({ subtree: true }).length);
  const months = await page.evaluate(() => {
    const box = (element) => element.getBoundingClientRect();
    const panel = box(document.querySelector('[data-year]'));
    const all = [...document.querySelectorAll('[data-year] li:not([hidden])')];
    const wrong = [];
    let sum = 0;
    for (const month of all) {
      const name = month.querySelector('.sr-only').textContent;
      sum += Number(name.match(/: (\d+)/)?.[1] ?? 0);
      const form = month.querySelector('svg');
      if (!form) continue;
      const [outer, count] = [box(form), box(month.querySelector('b'))];
      if (getComputedStyle(month).opacity !== '1') wrong.push(`${name} cannot be seen`);
      if (outer.left < panel.left + 20 || outer.right > panel.right - 20) wrong.push(`${name} leaves the panel`);
      if (count.width > outer.width * .86) wrong.push(`${name}: its number is wider than its form`);
    }
    const forms = all.filter((month) => month.querySelector('svg')).map((month) => box(month.querySelector('svg')));
    forms.forEach((a, index) => forms.slice(index + 1).forEach((b) => { if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) wrong.push('two months cover each other'); }));
    return { count: all.length, sum, total: Number(document.querySelector('[data-year] dd').textContent.replaceAll(',', '')), wrong };
  });
  assert.deepEqual([months.wrong, months.count >= 12, months.sum], [[], true, months.total], `${kind}: the months add up to the year`);

  const region = page.locator('[data-heatmap]');
  await place(260);
  const day = () => page.evaluate(() => {
    const box = (element) => element?.getBoundingClientRect();
    const tooltip = document.querySelector('[data-year] .m3-tooltip');
    const [mark, tip, panel] = [box(document.querySelector('[data-heatmap] circle')), box(tooltip), box(document.querySelector('[data-year]'))];
    return { text: tooltip?.textContent, shown: tooltip ? getComputedStyle(tooltip).opacity === '1' : false, count: document.querySelectorAll('[data-heatmap] circle').length, above: Boolean(tip) && tip.bottom < mark.top && tip.left >= panel.left - 1 && tip.right <= panel.right + 1, top: mark?.top };
  });
  // Three days with contributions, from the newest half of the year.
  const days = await page.locator('[data-heatmap] svg').last().evaluate((svg) => {
    const { left, top, width } = svg.getBoundingClientRect();
    const unit = width / svg.viewBox.baseVal.width;
    const all = [...svg.querySelectorAll('path:not([data-level="0"])')].flatMap((path) => [...path.getAttribute('d').matchAll(/M([\d.]+) ([\d.]+)/g)].map(([, x, y]) => [Number(x), Number(y)])).sort(([a], [b]) => a - b);
    return [all[0], all[Math.floor(all.length / 2)], all.at(-1)].map(([x, y]) => [left + x * unit, top + y * unit]);
  });
  const texts = new Set();
  for (const [x, y] of days) {
    if (touch) await page.touchscreen.tap(x, y); else await page.mouse.move(x, y);
    await page.waitForTimeout(450);
    const { text, top, ...look } = await day();
    texts.add(text);
    assert.match(text, /^\d+ contributions? /);
    assert.ok(Math.abs(top - y) < 14, `${kind}: the ring is around the day that was meant`);
    assert.deepEqual(look, { shown: true, count: 1, above: true }, `${kind}: one day is marked, with its tooltip above it`);
  }
  assert.equal(texts.size, 3);
  if (!touch) {
    await page.mouse.move(2, 2);
    await page.waitForTimeout(300);
    assert.equal((await day()).shown, false, 'The tooltip leaves with the mouse');
  }
  await page.keyboard.press('Shift');
  await region.focus();
  await page.keyboard.press('End');
  const newest = await day();
  for (let press = 0; press < 30; press += 1) await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(450);
  const earlier = await day();
  assert.ok(earlier.shown && earlier.above && earlier.text !== newest.text, `${kind}: the arrow keys take the day along: ${JSON.stringify(earlier)}`);
  // On a phone the first half of the year stands above the second.
  assert.equal(earlier.top < newest.top - 60, touch);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  assert.equal((await day()).shown, false);
}

/** A page that is ready for a visitor, and what went wrong on it. */
async function openWatched(options, path) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block', ...options });
  await context.addInitScript((key) => {
    sessionStorage.setItem(key, 'true');
    window.shifts = [];
    new PerformanceObserver((list) => list.getEntries().forEach(({ hadRecentInput, value, sources }) => { if (!hadRecentInput) window.shifts.push(`${value.toFixed(4)} ${sources.map(({ node }) => node?.className ?? node?.nodeName).join(', ')}`); })).observe({ type: 'layout-shift' });
  }, introKey);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(base + path);
  await page.locator('[data-route-ready=true]').waitFor({ state: 'attached' });
  // The motion runtime loads after the page. It answers for the page that is already here.
  await page.waitForFunction(() => !dispatchEvent(new CustomEvent('portfolio:route-request', { detail: location.pathname, cancelable: true })));
  return { page, context, close: async (at) => {
    assert.deepEqual([errors, await page.evaluate(() => window.shifts)], [[], []], `${at}: errors, and what jumped`);
    await context.close();
  } };
}
const phoneSize = (width, height) => ({ viewport: { width, height }, isMobile: true, hasTouch: true });

/** The desk on About. This browser draws with the processor, where the page keeps its flat form, so most of this asks for it all the same. */
async function verifyDesk() {
  const allow = () => {
    const { getContext } = HTMLCanvasElement.prototype, { getParameter } = WebGL2RenderingContext.prototype, UNMASKED_RENDERER = 37446;
    HTMLCanvasElement.prototype.getContext = function (kind, options) { return getContext.call(this, kind, { ...options, failIfMajorPerformanceCaveat: false }); };
    WebGL2RenderingContext.prototype.getParameter = function (name) { return name === UNMASKED_RENDERER ? 'A graphics card' : getParameter.call(this, name); };
    Object.defineProperty(Navigator.prototype, 'hardwareConcurrency', { get: () => 8 });
    Object.defineProperty(Navigator.prototype, 'deviceMemory', { get: () => 8 });
  };
  const open = async (options, ready = true) => {
    const context = await browser.newContext({ serviceWorkers: 'block', ...options });
    await context.addInitScript((key) => {
      sessionStorage.setItem(key, 'true');
      window.shifts = [];
      new PerformanceObserver((list) => list.getEntries().forEach(({ hadRecentInput, value }) => { if (!hadRecentInput) window.shifts.push(value); })).observe({ type: 'layout-shift', buffered: true });
    }, introKey);
    if (ready) await context.addInitScript(allow);
    const page = await context.newPage(), errors = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    await page.goto(base + '/about');
    if (ready) await solid(page);
    return { page, close: async (at) => { assert.deepEqual([errors, await page.evaluate(() => window.shifts.filter((shift) => shift > .0001))], [[], []], `${at}: errors, and what jumped`); await context.close(); } };
  };
  /** A link on the desk scrolls the page smoothly, and that goes on after a single jump to the top. */
  const top = (page) => page.evaluate(() => new Promise((resolve) => {
    let calm = 0;
    const look = () => { calm = scrollY === 0 ? calm + 1 : 0; if (calm > 20) { resolve(); return; } scrollTo({ top: 0, behavior: 'instant' }); requestAnimationFrame(look); };
    look();
  }));
  const solid = (page) => page.locator('.stage[data-solid]').waitFor({ state: 'attached', timeout: 60_000 });
  const named = (page) => page.evaluate(() => document.querySelector('[data-thing][data-named]').dataset.thing);
  /** Until the named link has stood still for a moment. */
  const settled = (page) => page.evaluate(() => new Promise((resolve) => {
    let last = '', same = 0;
    const look = () => { const now = document.querySelector('[data-thing][data-named]').style.translate; same = now && now === last ? same + 1 : 0; last = now; if (same > 12) resolve(); else requestAnimationFrame(look); };
    look();
  }));
  const wrong = () => {
    const out = [], box = (element) => element.getBoundingClientRect(), panel = box(document.querySelector('.stage'));
    const name = document.querySelector('[data-thing][data-named]'), turn = name.parentElement.querySelector('button');
    const words = [...document.querySelectorAll('.stage h1, .stage p')].flatMap((element) => { const range = document.createRange(); range.selectNodeContents(element); return [...range.getClientRects()]; }).filter(({ width }) => width > 2);
    for (const [what, element] of [['the name', name], ['the button', turn]]) {
      const own = box(element);
      if (own.left < panel.left || own.right > panel.right || own.top < panel.top || own.bottom > panel.bottom) out.push(`${what} leaves the panel`);
      if (own.width < 48 || own.height < 47.9) out.push(`${what} is ${own.width} by ${own.height}`);
      if (words.some((word) => word.left < own.right && own.left < word.right && word.top < own.bottom - 1 && own.top < word.bottom - 1)) out.push(`${what} covers words`);
    }
    if (getComputedStyle(document.querySelector('.stage-art')).visibility !== 'hidden') out.push('the flat form is still there');
    if (document.documentElement.scrollWidth > innerWidth) out.push('the page is too wide');
    return out;
  };
  /** Where a thing is. Its name ends just above it, so the search goes down from there. The desk leans with the mouse, and the camera is small: steps across all of the canvas can miss it. */
  const seek = async (page, thing) => {
    for (let down = 2; down < 80; down += 4) for (const aside of [0, -6, 6, -14, 14, -30, 30]) {
      const name = await page.locator(`[data-thing="${thing}"]`).evaluate((element) => { const { left, width, bottom } = element.getBoundingClientRect(); return [left + width / 2, bottom]; });
      const at = [name[0] + aside, name[1] + down];
      await page.mouse.move(...at);
      await page.evaluate(() => new Promise(requestAnimationFrame));
      if (await named(page) === thing) return at;
    }
    throw new Error(`nothing on the desk is the ${thing}`);
  };

  {
    const { page, close } = await open({ viewport: { width: 1440, height: 900 } }, false);
    await page.waitForTimeout(3000);
    assert.equal(await page.locator('.stage[data-solid]').count(), 0, 'without a graphics card the flat form stays');
    assert.equal(await page.locator('.stage-art').evaluate((element) => getComputedStyle(element).visibility), 'visible');
    assert.equal(await page.getByRole('button', { name: 'Turn the desk' }).count(), 0, 'nothing of the desk can be reached');
    await close('flat');
  }
  const sizes = [[1440, 900], [1024, 768], [840, 900], [768, 1024], [600, 900], [390, 844], [320, 568], [844, 390]];
  const check = async ([width, height]) => {
    const { page, close } = await open(width < 840 || height < 500 ? phoneSize(width, height) : { viewport: { width, height } });
    await page.waitForTimeout(900);
    const turn = page.getByRole('button', { name: 'Turn the desk' });
    for (let quarter = 0; quarter < 4; quarter += 1) {
      await settled(page);
      assert.deepEqual(await page.evaluate(wrong), [], `${width}x${height}, turned ${quarter} times`);
      await turn.evaluate((button) => button.click());
      await page.waitForTimeout(120);
    }
    await close(`${width}x${height}`);
  };
  for (let first = 0; first < sizes.length; first += 4) await Promise.all(sizes.slice(first, first + 4).map(check));
  {
    const { page, close } = await open({ viewport: { width: 1440, height: 900 } });
    await settled(page);
    assert.equal(await named(page), 'screen', 'a name is there from the start');
    await page.mouse.click(...await seek(page, 'case'));
    await page.waitForFunction(() => location.hash === '#about-experience' && document.activeElement.id === 'about-experience');
    await top(page);
    await page.locator('[data-thing=plant]').focus();
    assert.equal(await named(page), 'plant', 'the keyboard shows the name');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => location.hash === '#about-learning');
    for (const name of ['/skills', '/about']) { await top(page); await page.locator(`nav a[href="${name}"]`).first().click(); await page.waitForURL(`**${name}`); }
    await solid(page);
    await close('mouse and keyboard');
  }
  {
    const { page, close } = await open(phoneSize(390, 844));
    await settled(page);
    const at = await seek(page, 'plant');
    await page.mouse.move(2, 840);
    await page.evaluate(() => document.activeElement?.blur());
    await page.touchscreen.tap(...at);
    await page.waitForTimeout(300);
    assert.deepEqual([await named(page), await page.evaluate(() => location.hash)], ['plant', ''], 'the first tap shows the name');
    await page.touchscreen.tap(...at);
    await page.waitForFunction(() => location.hash === '#about-learning');
    await top(page);
    await page.waitForTimeout(300);
    const [x, y] = await seek(page, 'camera');
    await page.mouse.move(2, 840);
    await page.touchscreen.tap(x - 14, y);
    await page.waitForFunction(() => document.querySelector('[data-thing][data-named]').dataset.thing === 'camera');
    await close('touch');
  }
  {
    const { page, close } = await open({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const where = () => page.locator('[data-thing=screen]').evaluate((element) => element.style.translate);
    const before = await where();
    await page.waitForTimeout(300);
    assert.equal(await where(), before, 'with reduced motion the desk stands still');
    await page.getByRole('button', { name: 'Turn the desk' }).click();
    await page.waitForFunction((old) => document.querySelector('[data-thing=screen]').style.translate !== old, before);
    const after = await where();
    await page.waitForTimeout(200);
    assert.equal(await where(), after, 'and turns at once');
    await close('reduced motion');
  }
  console.log(`The desk on About: ${sizes.length} sizes from every side, mouse, touch, keyboard, reduced motion, and the flat form`);
}

/** Every certificate opens out of its badge and closes into it, in whatever way and however quickly. */
async function verifyCertificates() {
  /** How many without and how many with a link were looked at. */
  const documents = [0, 0];
  for (const kind of ['touch', 'mouse', 'keyboard', 'reduced']) {
    const { page, context, close } = await openWatched({ ...(kind === 'touch' ? phoneSize(390, 844) : {}), reducedMotion: kind === 'reduced' ? 'reduce' : 'no-preference' }, '/achievements');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const badges = page.locator('#achievement-certifications [aria-haspopup=dialog]');
    await page.locator('#achievement-certifications').scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    const press = async (badge) => {
      if (kind === 'touch') await badge.tap();
      else if (kind === 'keyboard') { await badge.focus(); await page.keyboard.press('Enter'); }
      else await badge.click();
    };
    const closed = async (badge, at) => {
      await page.waitForFunction(() => !document.querySelector('dialog[open], [data-away]') && !document.getAnimations().some(({ effect, playState }) => playState === 'running' && effect?.target?.closest?.('dialog, #achievement-certifications')));
      assert.ok(await badge.evaluate((element) => document.activeElement === element), `${at}: the focus is back on its badge`);
      assert.equal(await badge.evaluate((element) => getComputedStyle(element).opacity), '1', `${at}: the badge is back`);
    };
    const titleOf = (badge) => badge.evaluate((element) => element.closest('li').querySelector('h3').textContent);
    const count = await badges.count();
    assert.equal(count, 4);
    for (let index = 0; index < count; index += 1) {
      const badge = badges.nth(index);
      const title = await titleOf(badge);
      const at = `${kind}, ${title}`;
      await badge.scrollIntoViewIfNeeded();
      await press(badge);
      const dialog = page.locator('main dialog[open]');
      await dialog.waitFor();
      await motionEnds(dialog);
      assert.equal(await dialog.locator('h2').textContent(), title, at);
      const look = await dialog.evaluate((element) => {
        const { left, top, right, bottom } = element.getBoundingClientRect();
        return { inside: left >= 0 && top >= 0 && right <= innerWidth && bottom <= innerHeight + 1, over: element.scrollWidth > element.clientWidth, focus: element.contains(document.activeElement), away: document.querySelectorAll('[data-away]').length };
      });
      assert.deepEqual(look, { inside: true, over: false, focus: true, away: 1 }, at);
      const copyId = dialog.getByRole('button', { name: /copy credential/i });
      if (await copyId.count()) {
        await copyId.click();
        await page.waitForFunction(() => navigator.clipboard.readText().then((text) => text.length > 12));
      }
      if (kind === 'mouse' || kind === 'reduced') for (const item of await dialog.locator('ul[aria-label] > li > :is(a, span)').all()) {
        const corner = async () => { await page.waitForTimeout(400); return item.evaluate((element) => [element.localName === 'a', getComputedStyle(element).borderRadius]); };
        await page.mouse.move(2, 2);
        const [opens, before] = await corner();
        await item.hover();
        assert.equal((await corner())[1] !== before, opens && kind === 'mouse', `${at}: only a document that can be opened changes its shape`);
        documents[Number(opens)] += 1;
      }
      if (!index) {
        const axe = await new AxeBuilder({ page }).include('dialog[open]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        assert.deepEqual(axe.violations.map(({ id }) => id), [], at);
      }
      if (index % 2) await page.keyboard.press('Escape');
      else if (kind === 'touch') await dialog.getByRole('button', { name: 'Close certificate' }).tap();
      else await dialog.getByRole('button', { name: 'Close certificate' }).click();
      await closed(badge, at);
    }
    // Quicker than it can open or close.
    const [first, last] = [badges.first(), badges.last()];
    await first.scrollIntoViewIfNeeded();
    for (const wait of [0, 40, 90, 160]) {
      await press(first);
      await page.waitForTimeout(wait);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(wait / 2);
    }
    await closed(first, `${kind}, quickly`);
    await last.scrollIntoViewIfNeeded();
    await press(last);
    await page.locator('main dialog[open]').waitFor();
    assert.equal(await page.locator('main dialog[open] h2').textContent(), await titleOf(last), `${kind}: the last one pressed is the one that opens`);
    await page.keyboard.press('Escape');
    await closed(last, `${kind}, the last one`);
    assert.ok(await page.evaluate(() => { const from = scrollY; scrollBy({ top: -300, behavior: 'instant' }); return scrollY < from; }), `${kind}: the page can be scrolled again`);
    await close(kind);
  }
  assert.ok(documents.every(Boolean), `documents: ${documents}`);
  console.log('Certificates checked');
}

/** Every page ends in color, with one large form that leads to Contact. Contact opens out of the panel and closes into it. */
async function verifyPageEnds() {
  const paths = ['/', '/projects', '/about', '/skills', '/achievements', '/resume'];
  const end = async (page) => {
    await page.waitForFunction(() => innerWidth >= 840 || !document.querySelector('footer').matches('[data-later]:not([data-here])'));
    // What is laid out on the way makes the page longer or shorter.
    for (let step = 0; step < 4; step += 1) {
      await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
      await page.waitForTimeout(120);
    }
  };
  const geometry = () => {
    const panel = document.querySelector('footer [data-stage]');
    const box = (element) => element.getBoundingClientRect();
    const outer = box(panel);
    const hello = panel.querySelector('a[href="/contact"]');
    const form = box(hello);
    const [x, y, radius] = [(form.left + form.right) / 2, (form.top + form.bottom) / 2, form.width / 2];
    const wrong = [];
    const words = [...panel.querySelectorAll('h2, p')].flatMap((element) => { const range = document.createRange(); range.selectNodeContents(element); return [...range.getClientRects()].map((rect) => [element.textContent.slice(0, 24), rect]); });
    const links = [...panel.querySelectorAll('nav > *')].map((element) => [element.textContent, box(element)]);
    for (const [name, { left, top, right, bottom }] of [...words, ...links]) {
      if (left < outer.left + 16 || right > outer.right - 16 || top < outer.top || bottom > outer.bottom - 12) wrong.push(`${name} leaves the panel`);
      const [dx, dy] = [Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom)];
      if (Math.hypot(dx, dy) < radius) wrong.push(`${name} touches the form`);
    }
    const label = box(hello.querySelector('svg').parentElement);
    if (label.left < x - radius * .86 || label.right > Math.min(outer.right - 12, x + radius * .86)) wrong.push('the words on the form leave it');
    for (const control of [hello, ...panel.querySelectorAll('nav > *')]) {
      const { left, top, right, bottom, width, height } = box(control);
      if (width < 48 || height < 48) wrong.push(`${control.textContent} is ${width} by ${height}`);
      if (bottom <= innerHeight && top >= 0 && !control.contains(document.elementFromPoint((left + Math.min(right, innerWidth)) / 2, (top + bottom) / 2))) wrong.push(`${control.textContent} is covered`);
    }
    const bar = [...document.querySelectorAll('[data-fixed-ui]')].find((element) => element.offsetWidth && box(element).top > innerHeight / 2);
    if (bar && box(bar).top < outer.bottom - 1) wrong.push('the navigation covers the end of the page');
    if (document.documentElement.scrollWidth > document.documentElement.clientWidth) wrong.push('the page can be scrolled sideways');
    return wrong;
  };

  await Promise.all([0, 1, 2].map(async (worker) => {
    for (const path of paths.filter((_, index) => index % 3 === worker)) {
      const { page, close } = await openWatched({ viewport: { width: 390, height: 844 } }, path);
      for (const [width, height] of [[320, 568], [360, 740], [390, 844], [599, 900], [600, 900], [667, 375], [768, 1024], [839, 900], [844, 390], [840, 900], [1024, 768], [1440, 900], [1920, 1080]]) {
        await page.setViewportSize({ width, height });
        await end(page);
        const wrong = await page.evaluate(geometry);
        if (wrong.length) failures.push(`End of ${path} at ${width}x${height}: ${wrong.join(', ')}`);
      }
      // A window that changes its size moves what is on the page.
      await page.evaluate(() => { window.shifts = []; });
      await close(`End of ${path}`);
    }
  }));

  for (const [kind, options, path] of [['touch', phoneSize(390, 844), '/'], ['touch', phoneSize(768, 1024), '/skills'], ['mouse', {}, '/achievements'], ['keyboard', {}, '/about'], ['reduced', { ...phoneSize(390, 844), reducedMotion: 'reduce' }, '/resume']]) {
    const at = `${kind}, ${path}`;
    const { page, close } = await openWatched(options, path);
    const hello = page.locator('footer a[href="/contact"]');
    const settled = (place) => page.waitForFunction((place) => location.pathname === place && !document.documentElement.dataset.routeTransition && document.activeElement?.matches('main h1'), place);
    const press = () => kind === 'touch' || kind === 'reduced' ? hello.tap() : kind === 'keyboard' ? hello.focus().then(() => page.keyboard.press('Enter')) : hello.click();
    const placeOf = () => hello.evaluate((element) => Math.round(element.getBoundingClientRect().top));
    await end(page);
    // The form has turned into its place, and nothing is drawn again on the way.
    const form = page.locator('footer [data-form]');
    assert.deepEqual(await form.evaluate((element) => [getComputedStyle(element).animationName === 'none', new DOMMatrix(getComputedStyle(element).transform).isIdentity]), [kind === 'reduced', true], at);
    // Where it is when it is pressed. The test may scroll a little before that.
    await page.evaluate(() => addEventListener('click', ({ target }) => { window.pressedAt = Math.round(target.closest('a').getBoundingClientRect().top); }, true));
    for (const back of ['slowly', 'at once']) {
      await press();
      await page.waitForFunction(() => location.pathname === '/contact');
      const before = await page.evaluate(() => window.pressedAt);
      if (back === 'slowly') {
        await settled('/contact');
        assert.deepEqual(await page.evaluate(() => [scrollY, document.querySelectorAll('footer [data-stage]').length, document.querySelectorAll('[style*="view-transition-name"]').length]), [0, 0, 0], `${at}: Contact has a quiet footer and opens at its top`);
      }
      await page.goBack();
      await page.waitForFunction((place) => location.pathname === place && !document.documentElement.dataset.routeTransition, path);
      await page.waitForTimeout(500);
      assert.ok(Math.abs(await placeOf() - before) <= 2, `${at}: back at the end of the page (${back}): ${before} and ${await placeOf()}`);
      assert.equal(await page.locator('footer [data-stage]').count(), 1);
    }
    await close(at);
  }

  // The address can be copied. Where the browser does not allow it, it is there to be selected.
  for (const allowed of [true, false]) {
    const { page, context, close } = await openWatched(phoneSize(390, 844), '/about');
    if (allowed) await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    else await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('not allowed')); document.execCommand = () => false; });
    await end(page);
    await page.locator('footer').getByRole('button', { name: 'Copy email' }).tap();
    if (allowed) await page.waitForFunction(() => navigator.clipboard.readText().then((text) => /^[^@\s]+@[^@\s]+$/.test(text)));
    else await page.waitForFunction(() => { const field = document.activeElement; return field.matches('footer .email-field') && field.selectionEnd - field.selectionStart === field.value.length && field.value.includes('@') && field.getBoundingClientRect().right < innerWidth - 16; });
    await close(`Copy email, ${allowed ? 'allowed' : 'not allowed'}`);
  }

  // Without scripts the end is there too.
  const context = await browser.newContext({ ...phoneSize(390, 844), javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(base + '/skills');
  const hello = page.locator('footer a[href="/contact"]');
  await hello.scrollIntoViewIfNeeded();
  assert.ok(await hello.isVisible() && await page.locator('footer h2').isVisible(), 'without scripts');
  await hello.tap();
  await page.waitForURL(base + '/contact');
  await context.close();
  console.log('The ends of the pages checked');
}

/** The name of every project is as wide as its panel, and never wider, also while a page keeps its stand-in fonts. */
async function verifyProjectNames() {
  const listed = await (await fetch(`${base}/sitemap.xml`)).text();
  const paths = [...new Set([...listed.matchAll(/\/projects\/[\w-]+/g)].map(([path]) => path))];
  assert.ok(paths.length >= 10);
  await Promise.all([0, 1, 2, 3].map(async (worker) => {
    const standIn = worker > 1;
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
    await context.addInitScript((key) => sessionStorage.setItem(key, 'true'), introKey);
    if (standIn) await context.route('**/*.woff2', (route) => route.abort());
    const page = await context.newPage();
    for (const path of paths.filter((_, index) => index % 2 === worker % 2)) {
      await page.goto(base + path);
      await page.evaluate(() => document.fonts.ready);
      for (const [width, height] of [[320, 640], [360, 740], [390, 844], [390, 400], [430, 932], [540, 420], [568, 320], [599, 900], [600, 960], [768, 1024], [839, 1000], [840, 900], [844, 390], [667, 375], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]]) {
        await page.setViewportSize({ width, height });
        const wrong = await page.evaluate(() => {
          const wrong = [];
          for (const name of document.querySelectorAll('main [data-part="title"]')) {
            const panel = name.closest('[data-part="panel"]').getBoundingClientRect();
            const large = name.querySelector('br')?.parentElement ?? name.querySelector('span > span');
            const words = document.createTreeWalker(large, NodeFilter.SHOW_TEXT);
            let widest = 0;
            while (words.nextNode()) {
              if (!words.currentNode.data.trim()) continue;
              const range = document.createRange();
              range.selectNodeContents(words.currentNode);
              const lines = [...range.getClientRects()].filter(({ width }) => width > 1);
              // A word that breaks has several pieces.
              if (!/\s/.test(words.currentNode.data.trim()) && lines.length > 1) wrong.push(`"${words.currentNode.data}" breaks`);
              for (const { left, right } of lines) {
                widest = Math.max(widest, right - left);
                if (left < panel.left + 4 || right > panel.right - 4) wrong.push(`"${words.currentNode.data}" leaves its panel by ${Math.round(Math.max(panel.left + 4 - left, right - panel.right + 4))}px`);
              }
            }
            if (!widest) wrong.push('a name is not there');
          }
          // The box of a large letter is higher than the letter.
          scrollTo({ top: 0, behavior: 'instant' });
          const back = document.querySelector('main a[data-returns]');
          const { left, top, width, height } = back.getBoundingClientRect();
          if ([.15, .5, .85].some((part) => !back.contains(document.elementFromPoint(left + width / 2, top + height * part)))) wrong.push('the way back is covered');
          const picture = document.querySelector('main [data-part="picture"]')?.getBoundingClientRect();
          for (const link of picture ? back.closest('[data-part="panel"]').querySelectorAll('a') : []) {
            const { left, right, top, bottom } = link.getBoundingClientRect();
            if (Math.min(right, picture.right) - Math.max(left, picture.left) > 1 && Math.min(bottom, picture.bottom) - Math.max(top, picture.top) > 1) wrong.push(`the picture covers "${link.textContent.trim()}"`);
          }
          if (document.documentElement.scrollWidth > document.documentElement.clientWidth) wrong.push('the page can be scrolled sideways');
          return wrong;
        });
        if (wrong.length) failures.push(`Name on ${path} at ${width}x${height}${standIn ? ', stand-in font' : ''}: ${wrong.join(', ')}`);
      }
    }
    await context.close();
  }));
  console.log('The names of the projects checked');
}

async function verifyPhase53MediaAndLightbox() {
  const consoleErrors = [];
  const collectErrors = (page) => {
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(String(err)));
  };

  // The first paint waits for every stylesheet. A single import can add one to every page (M3E_MOTION.md, "One more stylesheet").
  for (const route of ['/', '/projects', '/projects/repograde', '/about', '/skills', '/achievements', '/contact', '/resume']) {
    const sheets = (await (await fetch(base + route)).text()).split('rel="stylesheet"').length - 1;
    assert.equal(sheets, 2, `${route} waits for ${sheets} stylesheets: the one of all pages and its own`);
  }

  for (const [route, budgetBytes] of [['/', 300 * 1024], ['/projects', 400 * 1024]]) {
    const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, reducedMotion: 'reduce' });
    try {
      await ctx.addInitScript((key) => sessionStorage.setItem(key, 'true'), introKey);
      const page = await ctx.newPage();
      collectErrors(page);
      let imageBytes = 0;
      page.on('response', async (response) => {
        const url = response.url();
        if (!url.includes('/projects/') && !url.includes('/_next/image')) return;
        const cl = Number(response.headers()['content-length'] ?? 0);
        if (cl > 0) imageBytes += cl;
        else {
          try { imageBytes += (await response.body()).byteLength; } catch {}
        }
      });

      const res = await page.goto(base + route, { waitUntil: 'networkidle' });
      assert.equal(res.status(), 200, route);
      await page.evaluate(async () => {
        if (document.fonts) await document.fonts.ready;
        const imgs = [...document.querySelectorAll('main img')];
        for (const img of imgs) {
          img.scrollIntoView({ behavior: 'instant', block: 'center' });
          if (!img.complete) {
            await new Promise((resolve) => {
              const done = () => resolve();
              img.addEventListener('load', done, { once: true });
              img.addEventListener('error', done, { once: true });
              setTimeout(done, 4000);
            });
          }
        }
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(200);

      const imgAudit = await page.evaluate(() =>
        [...document.querySelectorAll('main img')].map((img) => ({
          alt: img.getAttribute('alt') ?? '',
          // The picture on the widget is part of a link whose words say what it is.
          decorative: img.getAttribute('alt') === '' && img.closest('.widget-photo') !== null,
          complete: img.complete,
          naturalWidth: img.naturalWidth,
          src: img.currentSrc || img.getAttribute('src') || '',
        })),
      );
      assert.ok(imgAudit.length > 0, `${route} expected project images`);
      for (const img of imgAudit) {
        assert.ok(img.complete && img.naturalWidth > 0, `${route} broken image: ${img.src}`);
        assert.ok(img.decorative || img.alt.trim().length > 0, `${route} missing alt text on ${img.src}`);
      }
      assert.ok(imageBytes > 0 && imageBytes <= budgetBytes, `${route} transferred ${imageBytes} image bytes (budget ${budgetBytes})`);

      if (route === '/projects') {
        const featuredCount = await page.locator('#projects-featured article').count();
        assert.equal(featuredCount, 8, `Expected the 8 featured projects, as on Home, got ${featuredCount}`);
      }
      console.log(`Media budget OK ${route}: ${imageBytes} B (${imgAudit.length} images)`);
    } finally {
      await ctx.close();
    }
  }

  // Interactive lightbox test (keyboard navigation, focus trap, Escape return focus, swipe & axe)
  const lightboxCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme: 'light' });
  try {
    await lightboxCtx.addInitScript((key) => sessionStorage.setItem(key, 'true'), introKey);
    const page = await lightboxCtx.newPage();
    collectErrors(page);
    await page.goto(base + '/projects/repograde', { waitUntil: 'networkidle' });

    const firstTrigger = page.locator('.detail-media-trigger').first();
    await firstTrigger.focus();
    await firstTrigger.click();
    const lightbox = page.locator('dialog.detail-lightbox[open]');
    await lightbox.waitFor({ state: 'visible' });

    const initialCounter = await lightbox.locator('.detail-lightbox-counter').innerText();
    assert.ok(initialCounter.includes('1 of 2'), `Expected '1 of 2', got ${initialCounter}`);

    await motionEnds(lightbox);
    const lightboxAxe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    assert.equal(lightboxAxe.violations.length, 0, `Lightbox axe violations: ${JSON.stringify(lightboxAxe.violations.map((v) => v.id))}`);

    await page.keyboard.press('ArrowRight');
    const nextCounter = await lightbox.locator('.detail-lightbox-counter').innerText();
    assert.ok(nextCounter.includes('2 of 2'), `Expected '2 of 2' after ArrowRight, got ${nextCounter}`);

    await page.keyboard.press('ArrowLeft');
    const prevCounter = await lightbox.locator('.detail-lightbox-counter').innerText();
    assert.ok(prevCounter.includes('1 of 2'), `Expected '1 of 2' after ArrowLeft, got ${prevCounter}`);

    // A finger pulls the picture past its middle and lets go: the browser's own scrolling does the rest.
    await page.waitForFunction(() => document.querySelector('.detail-lightbox [role=region]').scrollLeft === 0);
    const touch = await lightboxCtx.newCDPSession(page);
    const finger = (type, x) => touch.send('Input.dispatchTouchEvent', { type, touchPoints: x ? [{ x, y: 420 }] : [] });
    await finger('touchStart', 330);
    for (let x = 320; x >= 80; x -= 10) { await finger('touchMove', x); await page.waitForTimeout(16); }
    // It rests before it lifts: headless Chromium does not play what a thrown picture does.
    await page.waitForTimeout(200);
    await finger('touchEnd');
    await page.waitForFunction(() => {
      const stage = document.querySelector('.detail-lightbox [role=region]');
      return stage.scrollLeft === stage.children[1].offsetLeft && document.querySelector('.detail-lightbox-counter').textContent.includes('2 of 2');
    }, null, { timeout: 5000 }).catch(() => assert.fail('The second picture did not follow the finger'));

    // Focus trap inside lightbox
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    const stillInside = await page.evaluate(() => Boolean(document.activeElement?.closest('dialog.detail-lightbox')));
    assert.equal(stillInside, true, 'Focus escaped lightbox during Tab trap');

    await page.keyboard.press('Escape');
    await lightbox.waitFor({ state: 'hidden' });
    const returnedFocus = await page.evaluate(() => document.activeElement?.classList.contains('detail-media-trigger'));
    assert.equal(returnedFocus, true, 'Focus did not return to trigger button on Escape');
  } finally {
    await lightboxCtx.close();
  }

  // Verify multi-link project detail & all screenshot-bearing detail routes
  const detailCtx = await browser.newContext({ viewport: { width: 1024, height: 820 }, colorScheme: 'dark' });
  try {
    await detailCtx.addInitScript((key) => sessionStorage.setItem(key, 'true'), introKey);
    const page = await detailCtx.newPage();
    collectErrors(page);
    for (const slug of ['repograde', 'hindsight', 'playhub', 'bd-buildcon-bhumi-developers', 'meetos']) {
      const res = await page.goto(base + `/projects/${slug}`, { waitUntil: 'networkidle' });
      assert.equal(res.status(), 200, `/projects/${slug}`);
      const broken = await page.locator('main img').evaluateAll(async (images) => {
        for (const image of images) image.loading = 'eager';
        const decoded = await Promise.allSettled(images.map((image) => image.decode()));
        return images.filter((image, index) => decoded[index].status === 'rejected' || image.naturalWidth === 0)
          .map((image) => image.currentSrc || image.src);
      });
      assert.deepEqual(broken, [], `/projects/${slug} broken images`);
      if (slug === 'repograde') {
        const trigger = page.locator('.detail-media-trigger').first();
        await trigger.click();
        const dialog = page.locator('dialog.detail-lightbox[open]');
        await dialog.waitFor();
        const stage = dialog.getByRole('region', { name: 'Screenshot' });
        assert.equal(await stage.getAttribute('tabindex'), '0');
        await stage.focus();
        assert.equal(await stage.evaluate((element) => element === document.activeElement), true);
        await motionEnds(dialog);
        const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        assert.deepEqual(result.violations.map((violation) => violation.id), [], 'Desktop lightbox axe');
        await page.keyboard.press('Escape');
        await dialog.waitFor({ state: 'hidden' });
        assert.equal(await trigger.evaluate((element) => element === document.activeElement), true);
      }
      if (slug === 'bd-buildcon-bhumi-developers') {
        const bdLinks = await page.evaluate(() =>
          [...document.querySelectorAll('#project-links a')].map((a) => ({
            href: a.getAttribute('href'),
            target: a.getAttribute('target'),
            rel: a.getAttribute('rel') ?? '',
          })),
        );
        assert.ok(bdLinks.some((l) => l.href === 'https://www.bdbuildcon.com/' && l.target === '_blank' && l.rel.includes('noopener')));
        assert.ok(bdLinks.some((l) => l.href === 'https://www.bhumidevelopers.co.in/' && l.target === '_blank' && l.rel.includes('noopener')));
      }
    }
  } finally {
    await detailCtx.close();
  }

  assert.deepEqual(consoleErrors, [], `Phase 53 console errors: ${consoleErrors.join('; ')}`);
  console.log('Phase 53 media, budget, dual links, and lightbox checks passed');
}

/** On a slow first visit a page can keep its stand-in fonts, which are not as wide as the web fonts. */
async function verifyStandInFonts() {
  const context = await browser.newContext({ viewport: { width: 320, height: 700 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  try {
    await context.addInitScript(key => sessionStorage.setItem(key, 'true'), introKey);
    await context.route('**/*.woff2', route => route.abort());
    const page = await context.newPage();
    for (const route of ['/', '/projects', '/projects/repograde', '/about', '/skills', '/achievements', '/contact', '/resume']) {
      await page.goto(base + route, { waitUntil: 'load' });
      await capture(page, route, 'stand-in fonts 320', 'light', null, false);
    }
  } finally { await context.close(); }

  // Fonts that come late wait for the next page. What stays on the screen then does not move.
  await Promise.all([390, 768, 1024, 1440].map(async (width) => {
    const context = await browser.newContext({ viewport: { width, height: 900 }, isMobile: width < 600, hasTouch: width < 840, serviceWorkers: 'block' });
    try {
      await context.addInitScript((key) => {
        sessionStorage.setItem(key, 'true');
        window.shifts = [];
        const place = ({ x, y, width, height }) => [x, y, width, height].map(Math.round).join(' ');
        new PerformanceObserver((list) => window.shifts.push(...list.getEntries().filter(({ hadRecentInput }) => !hadRecentInput).map(({ value, sources }) =>
          [value, ...sources.map(({ node, previousRect, currentRect }) => `${node?.nodeName}.${node?.className ?? ''} "${node?.textContent.slice(0, 30)}" ${place(previousRect)} -> ${place(currentRect)}`)]))).observe({ type: 'layout-shift', buffered: true });
      }, introKey);
      let arrive;
      const late = new Promise((resolve) => { arrive = resolve; });
      await context.route('**/*.woff2', async (route) => { await late; await route.continue(); });
      const page = await context.newPage();
      await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
      await page.locator('[data-route-ready=true]').waitFor({ state: 'attached' });
      await page.waitForTimeout(500);
      arrive();
      await page.waitForLoadState('load');
      await page.waitForTimeout(500);
      // The header stays. Chrome only counts what moves by 3px or more, so its parts are measured as well.
      await page.evaluate(() => {
        window.places = () => [...document.querySelectorAll('.site-header :is(a, button)')].map((part) => { const { left, width } = part.getBoundingClientRect(); return { part: part.textContent, left, width }; });
        window.before = window.places();
      });
      await page.waitForFunction(() => !dispatchEvent(new CustomEvent('portfolio:route-request', { detail: '/about', cancelable: true })));
      await page.waitForFunction(() => !document.documentElement.dataset.routeTransition && document.activeElement.matches('main h1'));
      assert.deepEqual(await page.evaluate(() => [window.__portfolioFonts.adopted, window.shifts, window.places().flatMap(({ part, left, width }, index) => {
        const [moved, wider] = [left - window.before[index].left, width - window.before[index].width];
        return Math.max(Math.abs(moved), Math.abs(wider)) < .1 ? [] : `${part}: ${moved.toFixed(2)}px along, ${wider.toFixed(2)}px wider`;
      })]), [true, [], []], `late fonts at ${width}px: they come with the next page and move nothing`);
    } finally { await context.close(); }
  }));
  // A link from somewhere else straight to a section ends there, also when the fonts change what is above it on the way.
  await Promise.all([390, 600, 768, 1440].map(async (width) => {
    const context = await browser.newContext({ viewport: { width, height: 1000 }, isMobile: width < 840, hasTouch: width < 840, serviceWorkers: 'block' });
    try {
      await context.addInitScript((key) => sessionStorage.setItem(key, 'true'), introKey);
      await context.route('**/*.woff2', async (route) => { await new Promise((resolve) => setTimeout(resolve, 80)); await route.continue(); });
      const page = await context.newPage();
      await page.goto(`${base}/achievements#achievement-github`, { waitUntil: 'load' });
      await page.waitForTimeout(2200);
      const place = () => page.locator('#achievement-github').evaluate((section) => { const { scrollMarginTop } = getComputedStyle(section); return Math.round(section.getBoundingClientRect().top - parseFloat(scrollMarginTop) - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)); });
      assert(Math.abs(await place()) <= 2, `a direct link at ${width}px ends ${await place()}px away from its section`);
    } finally { await context.close(); }
  }));
  console.log('Stand-in font checks completed');
}

/** On a slow network a page comes in pieces, and the browser shows what it has. Nothing may jump when the rest comes. */
async function verifyPagesInPieces() {
  const pieces = 12;
  const loads = routes.flatMap((route) => [390, 1440].flatMap((width) => Array.from({ length: pieces }, (_, index) => ({ route, width, at: (index + .5) / pieces }))));
  // Stands between the browser and the site, and keeps the second half of a page back until `rest` is called.
  const network = createServer((request, response) => {
    get(base + request.url, { headers: { ...request.headers, host: new URL(base).host, 'accept-encoding': 'identity' } }, async (answer) => {
      const body = Buffer.concat(await answer.toArray());
      response.writeHead(answer.statusCode, answer.headers);
      const load = /text\/html/.test(answer.headers['content-type']) && loads[request.headers['x-load']];
      if (!load) { response.end(body); return; }
      const start = body.indexOf('<body');
      const cut = Math.round(start + (body.lastIndexOf('</nav>') - start) * load.at);
      response.write(body.subarray(0, cut));
      load.rest = () => response.end(body.subarray(cut));
    }).on('error', () => response.destroy());
  });
  await new Promise((ready) => network.listen(0, '127.0.0.1', ready));
  const address = `http://127.0.0.1:${network.address().port}`;
  const queue = [...loads.entries()];
  const jumps = [];
  let shown = 0;
  await Promise.all(Array.from({ length: 6 }, async () => {
    for (let next = queue.pop(); next; next = queue.pop()) {
      const [index, load] = next;
      const phone = load.width < 600;
      const context = await browser.newContext({ viewport: { width: load.width, height: phone ? 844 : 900 }, isMobile: phone, hasTouch: phone, serviceWorkers: 'block', extraHTTPHeaders: { 'x-load': String(index) } });
      await context.addInitScript((introKey) => {
        sessionStorage.setItem(introKey, 'true');
        window.jumps = [];
        const nameOf = ({ node }) => node?.className?.baseVal ?? node?.className ?? node?.nodeName;
        // Less is a 0 in every report. The name on a form of Skills, for one, moves by 10px when just this form is cut in two.
        const counts = ({ value }) => value >= .0005;
        new PerformanceObserver((list) => window.jumps.push(...list.getEntries().filter(counts).map(({ value, sources }) => `${value.toFixed(4)} ${sources.map(nameOf).join(', ')}`))).observe({ type: 'layout-shift', buffered: true });
      }, introKey);
      const page = await context.newPage();
      await page.goto(address + load.route, { waitUntil: 'commit' });
      const seen = await page.waitForFunction(() => performance.getEntriesByName('first-contentful-paint').length, null, { timeout: 2000 }).then(() => true, () => false);
      if (seen) shown += 1;
      await page.waitForTimeout(80);
      load.rest();
      await page.waitForLoadState('load');
      await page.waitForTimeout(150);
      for (const jump of await page.evaluate(() => window.jumps)) jumps.push(`${load.route} ${load.width}px, cut at ${load.at.toFixed(2)}: ${jump}`);
      await context.close();
    }
  }));
  network.close();
  assert(shown > loads.length / 2, `only ${shown} of ${loads.length} pages were seen half finished`);
  assert.deepEqual(jumps, []);
  console.log(`Pages in pieces checked (${shown} of ${loads.length} seen half finished)`);
}

async function verifyLandscapeSweep() {
  for (const scheme of ['light', 'dark']) {
    for (const width of landscapeSweepWidths) {
      const height = Math.min(430, Math.max(320, Math.round(width * 0.54)));
      const ctx = await browser.newContext({
        viewport: { width, height },
        isMobile: true,
        hasTouch: true,
        reducedMotion: 'reduce',
        colorScheme: scheme,
      });
      try {
        await ctx.addInitScript(({ scheme, key }) => {
          localStorage.setItem('portfolio-theme', scheme);
          sessionStorage.setItem(key, 'true');
        }, { scheme, key: introKey });
        const page = await ctx.newPage();
        for (const route of ['/', '/projects', '/achievements', '/skills', '/contact']) {
          const response = await page.goto(base + route, { waitUntil: 'load' });
          assert.equal(response.status(), 200, `Landscape ${route} ${width}x${height}`);
          await page.evaluate(() => document.fonts.ready);
          await capture(page, route, `${width}x${height} landscape`, scheme, null, false);
        }
      } finally {
        await ctx.close();
      }
    }
  }
  console.log('Landscape viewport sweep completed');
}

const server = process.env.MOBILE_URL ? null : spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', '4382'], { stdio: 'inherit' });
/** On a phone, everything fixed to the screen jumps while the page is wider than the screen, even for a moment. No event tells. */
function watchWidth(browser) {
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (options) => {
    const context = await newContext(options);
    if (!options?.isMobile) return context;
    const told = new Set();
    await context.exposeBinding('tooWide', ({ page }, width, screenWidth) => {
      const { pathname } = new URL(page.url());
      if (!told.has(pathname)) failures.push(`${pathname}: the page was ${width}px wide on a screen of ${screenWidth}px`);
      told.add(pathname);
    });
    await context.addInitScript(() => {
      const look = () => {
        // Without its viewport setting, a page is 980px wide.
        const parsed = document.readyState !== 'loading' && document.querySelector('meta[name=viewport]');
        if (parsed && innerWidth > screen.width) tooWide(innerWidth, screen.width);
        requestAnimationFrame(look);
      };
      look();
    });
    return context;
  };
}

let browser;
try {
  for (let attempt = 0; ; attempt += 1) {
    if (await fetch(base).then((response) => response.ok).catch(() => false)) break;
    if (attempt >= 60 || server?.exitCode != null) throw new Error('Production server unavailable. Run npm run build first.');
    await delay(500);
  }
  await mkdir(output, { recursive: true });
  // Playwright hides scrollbars, but the page still keeps their place free (`scrollbar-gutter`): `100vw` would be too wide.
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, ignoreDefaultArgs: ['--hide-scrollbars'] });
  watchWidth(browser);
  if (process.argv.includes('--phase52-only')) {
    await verifyPhase52Features();
  } else if (process.argv.includes('--phase53-only')) {
    await verifyPhase53MediaAndLightbox();
  } else {
    for (const seed of seeds) for (const scheme of schemes) for (const width of widths) {
    if (!audit && !landscape && [320, 390, 768, 1440].includes(width)) {
      try { await verifyIntroLayout(seed, scheme, width); }
      catch (error) { failures.push(`Intro ${width} ${scheme} ${seed ?? 'Default'}: ${error.message}`); }
    }
    const context = await browser.newContext({
      viewport: { width, height: landscape ? Math.min(430, Math.round(width * 0.56)) : width === 844 ? 390 : 820 },
      isMobile: landscape || width <= 1024, hasTouch: landscape || width <= 1024,
      deviceScaleFactor: 1, reducedMotion: 'reduce', colorScheme: scheme,
    });
    const palette = seed ? { ...createDynamicColorRecord(seed), mode: 'seed' } : { mode: 'default' };
    await context.addInitScript(({ palette, scheme, introKey }) => {
      localStorage.setItem('portfolio-color-palette', JSON.stringify(palette));
      localStorage.setItem('portfolio-theme', scheme);
      sessionStorage.setItem(introKey, 'true');
    }, { palette, scheme, introKey });
    const page = await context.newPage();
    for (const route of audit && [360, 390].includes(width) ? [...routes, ...detailRoutes] : routes) {
      const response = await page.goto(base + route, { waitUntil: 'load' });
      assert.equal(response.status(), route === '/phase-38-404' ? 404 : 200, route);
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.locator('html').getAttribute('data-color-palette'), palette.mode);
      assert.equal(await page.locator('html').getAttribute('data-theme'), scheme);
      if (seed) assert.equal(await page.locator('html').getAttribute('data-color-seed'), seed);
      await capture(page, route, width, scheme, seed, audit && [360, 390].includes(width));
      if (!audit && !landscape && [390, 1440].includes(width) && !seed) {
        const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        const violations = result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }));
        axeResults.push({ route, scheme, width, violations });
        if (violations.length) failures.push(`${route} ${width} ${scheme} axe: ${violations.map((violation) => violation.id).join(', ')}`);
      }
    }
    if (!audit && !landscape && width === 390 && scheme === 'light' && !seed) {
      try { await verifyOverlayStates(page); }
      catch (error) { failures.push(`Overlay interaction: ${error.message}`); }
    }
    if (!audit && !landscape && width === 390) {
      try { await verifyShortcutSwitchFocus(page); }
      catch (error) { failures.push(`Shortcut focus ${scheme} ${seed ?? 'Default'}: ${error.message}`); }
    }
    if (!audit && !landscape && width === 320 && scheme === 'light' && !seed) {
      try { await verifyContainedSkills(page); }
      catch (error) { failures.push(`Contained skills: ${error.message}`); }
    }
    await context.close();
    console.log(`${width} ${scheme} ${seed ?? 'Default'} checked`);
  }
  if (audit) await verifyBrowserZoom();
  else if (!landscape) {
    try { await verifyNavigationRail(); }
    catch (error) { failures.push(`Adaptive navigation: ${error.message}`); }
    try { await verifyDesktopNavigation(); }
    catch (error) { failures.push(`Expanded navigation: ${error.message}`); }
    try { await verifyWideRail(); }
    catch (error) { failures.push(`The wide rail: ${error.message}`); }
    try { await verifyWayBack(); }
    catch (error) { failures.push(`The way back: ${error.stack ?? error.message}`); }
    try { await verifyOfflineFallback(); }
    catch (error) { failures.push(`Offline fallback: ${error.message}`); }
    try { await verifyStages(); }
    catch (error) { failures.push(`The color every page opens with: ${error.message}`); }
    try { await verifyHome(); }
    catch (error) { failures.push(`Home: ${error.stack ?? error.message}`); }
    try { await verifyContactForm(); }
    catch (error) { failures.push(`Contact form: ${error.message}`); }
    try { await verifyContactSentence(); }
    catch (error) { failures.push(`Contact sentence: ${error.message}`); }
    try { await verifyDesk(); }
    catch (error) { failures.push(`The desk: ${error.message}`); }
    if (!touchSmoke) {
      try { await verifyStandInFonts(); }
      catch (error) { failures.push(`Stand-in fonts: ${error.message}`); }
      try { await verifyPagesInPieces(); }
      catch (error) { failures.push(`Pages in pieces: ${error.message}`); }
      try { await verifyLandscapeSweep(); }
      catch (error) { failures.push(`Landscape sweep: ${error.message}`); }
      try { await verifyBrowserZoom(); }
      catch (error) { failures.push(`Browser zoom 200%: ${error.message}`); }
      try { await verifyProjectFiltering(); }
      catch (error) { failures.push(`Project filtering: ${error.message}`); }
      try { await verifyPhase52Features(); }
      catch (error) { failures.push(`Phase 52 features: ${error.message}`); }
      try { await verifyPlatformContrast(); }
      catch (error) { failures.push(`Platform contrast: ${error.message}`); }
      try { await verifyProjectPages(); }
      catch (error) { failures.push(`Project pages: ${error.message}`); }
      try { await verifyProjectToolbar(); }
      catch (error) { failures.push(`The toolbar of a project: ${error.message}`); }
      try { await verifyPhotoColors(); }
      catch (error) { failures.push(`Colors from a photo: ${error.message}`); }
      try { await verifyColorWindow(); }
      catch (error) { failures.push(`The window for the colors: ${error.message}`); }
      try { await verifyPosters(); }
      catch (error) { failures.push(`Posters: ${error.message}`); }
      try { await verifyMiddles(); }
      catch (error) { failures.push(`Middles: ${error.message}`); }
      try { await verifyTiles(); }
      catch (error) { failures.push(`Tiles: ${error.message}`); }
      try { await verifyCarousel(); }
      catch (error) { failures.push(`The carousel: ${error.message}`); }
      try { await verifySkillWall(); }
      catch (error) { failures.push(`The wall of skills: ${error.message}`); }
      try { await verifySkillsMotion(); }
      catch (error) { failures.push(`Skills motion: ${error.message}`); }
      try { await verifyAchievementsMotion(); }
      catch (error) { failures.push(`Achievements motion: ${error.message}`); }
      try { await verifyCertificates(); }
      catch (error) { failures.push(`Certificates: ${error.message}`); }
      try { await verifyPageEnds(); }
      catch (error) { failures.push(`The ends of the pages: ${error.message}`); }
      try { await verifyProjectNames(); }
      catch (error) { failures.push(`The names of the projects: ${error.message}`); }
      try { await verifyPhase53MediaAndLightbox(); }
      catch (error) { failures.push(`Phase 53 media & lightbox: ${error.message}`); }
    }
  }
  }
  await writeFile(`${output}/measurements.json`, JSON.stringify(cases, null, 2));
  if (axeResults.length) await writeFile(`${output}/axe.json`, JSON.stringify(axeResults, null, 2));
  if (failures.length) {
    console.error(failures.slice(0, 30).join('\n'));
    console.error(`${failures.length} checks failed. See ${output}/measurements.json.`);
    process.exitCode = 1;
  }
} finally {
  await browser?.close();
  server?.kill();
}
