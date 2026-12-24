// The Unit Converter's tests
import fs from 'node:fs/promises';
import vm from 'node:vm';
import { test, expect, toolTests } from './.site/tests/kit/common.mjs';

toolTests({ name: 'Unit Converter' });

const Units = vm.runInNewContext(`${await fs.readFile('../docs/assets/js/units.js', 'utf8')}; Units`);
const all = Units.KINDS.flatMap(kind => kind.groups.map(group => ({ kind: kind.id, ...group })));
const convert = (kind, value, from, to) => {
	const called = name => unit => unit.symbol === name || unit.name === name;  // both gallons are gal, so those go by name
	const { units } = all.find(group => group.kind === kind && group.units.some(called(from)) && group.units.some(called(to)));
	return Number(Units.write(Units.convert(value, units.find(called(from)), units.find(called(to)))));
};

// Checked against published figures (NIST SP 811), not worked out from the sizes in units.js
test('converts properly', () => {
	for (const [kind, value, from, to, answer] of [
		['field', 3000, 'm', 'ft', 9842.52], ['field', 10000, 'ft', 'm', 3048],
		['field', 1, 'm³', 'bbl', 6.289811], ['field', 1, 'bbl', 'm³', 0.1589873], ['field', 1, 'bbl', 'US gallons', 42], ['field', 1, 'bbl', 'Imperial gallons', 34.97232],
		['field', 1, 'Imperial gallons', 'US gallons', 1.20095],
		['field', 1, 'psi', 'kPa', 6.894757], ['field', 1, 'bar', 'psi', 14.50377], ['field', 1, 'bar', 'kPa', 100], ['field', 3000, 'psi', 'bar', 206.8427],
		['field', -40, '°C', '°F', -40], ['field', 100, '°C', '°F', 212], ['field', 0, '°F', '°C', -17.77778],
		['length', 1, 'mi', 'km', 1.609344], ['length', 1, 'in', 'mm', 25.4], ['length', 1, 'nmi', 'm', 1852], ['length', 1, 'yd', 'ft', 3],
		['weight', 1, 'lb', 'g', 453.5924], ['weight', 1, 'kg', 'lb', 2.204623], ['weight', 16, 'oz', 'lb', 1], ['weight', 1, 'short ton', 'lb', 2000],
		['volume', 1, 'US gallons', 'L', 3.785412], ['volume', 1, 'Imperial gallons', 'L', 4.54609], ['volume', 1, 'cup', 'fl oz', 8], ['volume', 1, 'tbsp', 'tsp', 3], ['volume', 1, 'fl oz', 'tbsp', 2], ['volume', 1, 'ft³', 'L', 28.31685],
		['temperature', 0, 'K', '°C', -273.15], ['temperature', 25, '°C', 'K', 298.15],
		['speed', 100, 'km/h', 'mph', 62.13712], ['speed', 1, 'kn', 'km/h', 1.852], ['speed', 36, 'km/h', 'm/s', 10],
		['area', 1, 'ha', 'ac', 2.471054], ['area', 1, 'mi²', 'ac', 640], ['area', 1, 'ac', 'ft²', 43560], ['area', 1, 'km²', 'ha', 100],
		['time', 1, 'wk', 'h', 168], ['time', 90, 'min', 'h', 1.5], ['time', 1, '365.25 d', 'd', 365.25],
	]) expect(convert(kind, value, from, to), `${value} ${from} in ${to}`).toBe(answer);
});

test('there and back again gives the same number, for every pair', () => {
	for (const { units } of all) for (const from of units) for (const to of units) {
		expect(Units.write(Units.convert(Units.convert(1234.5, from, to), to, from)), `${from.name} and ${to.name}`).toBe('1234.5');
	}
});

test('reads numbers the ways people type them', () => {
	for (const [typed, number] of [['1250.5', 1250.5], ['1,250.5', 1250.5], ['1 250,5', 1250.5], ['12,345,678', 12345678], ['1,250', 1250], ['2,5', 2.5], ['.5', 0.5], ['5.', 5], ['−40', -40], ['-40', -40], ['1e3', 1000]]) expect(Units.read(typed), typed).toBe(number);
	for (const typed of ['', '-', '.', 'abc', '1.2.3', '1,2,3', '0x10', '12 m']) expect(Units.read(typed), typed).toBe(null);
});

test('typing in any box updates the others', async ({ page }) => {
	await page.goto('./');
	const depth = page.locator('#kind-field section').first();
	await depth.getByLabel('Metres').fill('3000');
	await expect(depth.getByLabel('Feet')).toHaveValue('9842.52');
	await depth.getByLabel('Feet').fill('1,000');
	await expect(depth.getByLabel('Metres')).toHaveValue('304.8');
	await depth.getByLabel('Feet').fill('abc');
	await expect(depth.getByLabel('Metres')).toHaveValue('');
	await expect(depth.locator('.status')).toContainText('Type a number');
	await depth.getByLabel('Feet').fill('');
	await expect(depth.locator('.status')).toHaveText('');
});

test('temperatures can go below zero without a minus key, but not below absolute zero', async ({ page }) => {
	await page.goto('./');
	await page.click('label:has([value="temperature"])');
	const boxes = page.locator('#kind-temperature');
	await boxes.getByRole('textbox', { name: 'Celsius' }).fill('40');
	await boxes.getByRole('button', { name: 'Switch Celsius' }).click();
	await expect(boxes.getByRole('textbox', { name: 'Fahrenheit' })).toHaveValue('-40');
	await boxes.getByRole('textbox', { name: 'Celsius' }).fill('-300');
	await expect(boxes.locator('.status')).toContainText('Absolute zero');
	await boxes.getByRole('textbox', { name: 'Kelvin' }).fill('0');
	await expect(boxes.locator('.status')).toHaveText('');
});

test('opens on the same kind after a refresh', async ({ page }) => {
	await page.goto('./');
	await expect(page.locator('#kind-field')).toBeVisible();
	await page.click('label:has([value="area"])');
	await page.reload();
	await expect(page.locator('#kind-area')).toBeVisible();
	await expect(page.locator('#kind-field')).toBeHidden();
});

test('on a phone, nothing is wider than the screen', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 740 });
	await page.goto('./');
	for (const kind of Units.KINDS) {
		await page.click(`label:has([value="${kind.id}"])`);
		expect(await page.evaluate(() => document.documentElement.scrollWidth), kind.name).toBeLessThanOrEqual(360);
	}
});
