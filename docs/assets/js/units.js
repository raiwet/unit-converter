// ═════════════════════════════════════════════
// The units, and the converting. Nothing in this part touches the page.
//
// To add a unit, add a line. size is how many of the group's base unit it holds: a foot is
// 0.3048 metres. These are the exact legal sizes, except where a comment says otherwise.
// ═════════════════════════════════════════════
const Units = (function () {
	const unit = (name, symbol, size) => ({ name, symbol, size });

	const metre = unit('Metres', 'm', 1), foot = unit('Feet', 'ft', 0.3048);
	const litre = unit('Litres', 'L', 1), cubicMetre = unit('Cubic metres', 'm³', 1000), barrel = unit('Barrels of oil', 'bbl', 158.987294928);  // 42 US gallons
	const usGallon = unit('US gallons', 'gal', 3.785411784), imperialGallon = unit('Imperial gallons', 'gal', 4.54609);
	// Temperatures don't all start at the same zero, so each says how to get to and from °C
	const celsius = { name: 'Celsius', symbol: '°C', toBase: value => value, fromBase: value => value };
	const fahrenheit = { name: 'Fahrenheit', symbol: '°F', toBase: value => (value - 32) * 5 / 9, fromBase: value => value * 9 / 5 + 32 };
	const kelvin = { name: 'Kelvin', symbol: 'K', toBase: value => value - 273.15, fromBase: value => value + 273.15 };

	// Each kind has one group of boxes, or several with titles. The first box starts at `start` (1 if not given).
	const KINDS = [
		{ id: 'field', name: 'Field', groups: [
			{ title: 'Depth', units: [metre, foot] },
			{ title: 'Volume', units: [cubicMetre, barrel, usGallon, imperialGallon] },
			{ title: 'Pressure', start: 100, units: [
				unit('Kilopascals', 'kPa', 1),
				unit('PSI', 'psi', 6.894757293168361),  // a pound of force (4.4482216152605 N) on a square inch
				unit('Bar', 'bar', 100),
			] },
			{ title: 'Temperature', start: 0, coldest: -273.15, units: [celsius, fahrenheit] },
		] },
		{ id: 'length', name: 'Length', groups: [{ units: [
			metre,
			unit('Kilometres', 'km', 1000),
			unit('Centimetres', 'cm', 0.01),
			unit('Millimetres', 'mm', 0.001),
			foot,
			unit('Inches', 'in', 0.0254),
			unit('Yards', 'yd', 0.9144),
			unit('Miles', 'mi', 1609.344),
			unit('Nautical miles', 'nmi', 1852),
		] }] },
		{ id: 'weight', name: 'Weight', groups: [{ units: [
			unit('Kilograms', 'kg', 1),
			unit('Grams', 'g', 0.001),
			unit('Milligrams', 'mg', 0.000001),
			unit('Tonnes', 't', 1000),
			unit('Pounds', 'lb', 0.45359237),
			unit('Ounces', 'oz', 0.028349523125),
			unit('US tons', 'short ton', 907.18474),
		] }] },
		{ id: 'volume', name: 'Volume', groups: [{ units: [
			litre,
			unit('Millilitres', 'mL', 0.001),
			cubicMetre,
			usGallon,
			imperialGallon,
			unit('US fluid ounces', 'fl oz', 0.0295735295625),
			unit('US cups', 'cup', 0.2365882365),
			unit('US tablespoons', 'tbsp', 0.01478676478125),
			unit('US teaspoons', 'tsp', 0.00492892159375),
			unit('Cubic feet', 'ft³', 28.316846592),
			barrel,
		] }] },
		{ id: 'temperature', name: 'Temperature', groups: [{ start: 0, coldest: -273.15, units: [celsius, fahrenheit, kelvin] }] },
		{ id: 'speed', name: 'Speed', groups: [{ start: 100, units: [
			unit('Kilometres per hour', 'km/h', 1 / 3.6),
			unit('Miles per hour', 'mph', 0.44704),
			unit('Metres per second', 'm/s', 1),
			unit('Feet per second', 'ft/s', 0.3048),
			unit('Knots', 'kn', 1852 / 3600),
		] }] },
		{ id: 'area', name: 'Area', groups: [{ units: [
			unit('Square metres', 'm²', 1),
			unit('Square feet', 'ft²', 0.09290304),
			unit('Hectares', 'ha', 10000),
			unit('Acres', 'ac', 4046.8564224),
			unit('Square kilometres', 'km²', 1000000),
			unit('Square miles', 'mi²', 2589988.110336),
		] }] },
		{ id: 'time', name: 'Time', groups: [{ units: [
			unit('Hours', 'h', 3600),
			unit('Minutes', 'min', 60),
			unit('Seconds', 's', 1),
			unit('Days', 'd', 86400),
			unit('Weeks', 'wk', 604800),
			unit('Years', '365.25 d', 31557600),  // with leap years averaged in
		] }] },
	];

	const toBase = (value, { size, toBase }) => size ? value * size : toBase(value);
	const fromBase = (value, { size, fromBase }) => size ? value / size : fromBase(value);
	const convert = (value, from, to) => from === to ? value : fromBase(toBase(value, from), to);

	// What someone typed, as a number: 1250.5, 1,250.5 and 1250,5 all work. null if it isn't one.
	function read(text) {
		let typed = text.replace(/[\s\u00a0\u202f]/g, '').replace(/^[−–]/, '-');
		if (/^-?\d{1,3}(,\d{3})+(\.\d*)?$/.test(typed)) typed = typed.replace(/,/g, '');
		else if (/^-?\d*,\d*$/.test(typed)) typed = typed.replace(',', '.');  // a decimal comma, on a phone set to French
		return /^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(typed) ? Number(typed) : null;
	}
	// Seven digits is more than any of this is measured to, and hides the computer's rounding
	const write = value => {
		const size = Math.abs(value);
		if (size && (size >= 1e15 || size < 1e-9)) return String(Number(value.toPrecision(7)));
		return (value.toLocaleString('en-US', { useGrouping: false, maximumSignificantDigits: 7 })).replace(/^-0$/, '0');
	};

	return { KINDS, convert, read, write };
})();
