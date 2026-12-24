(function () {
	const $ = id => document.getElementById(id);
	const el = (tag, set, ...inside) => { const made = Object.assign(document.createElement(tag), set); made.append(...inside); return made; };

	// ── The kinds, as pills, and a page of boxes for each ──
	for (const kind of Units.KINDS) {
		$('kinds').append(el('label', {}, el('input', { type: 'radio', name: 'view', value: kind.id, checked: kind === Units.KINDS[0] }), el('span', { textContent: kind.name })));
		$('boxes').append(el('div', { id: `kind-${kind.id}`, className: 'kind' }, ...kind.groups.map((group, i) => boxes(group, `${kind.id}-${i}`, kind.name))));
	}

	function boxes(group, id, kindName) {
		const status = el('p', { className: 'status' });
		status.setAttribute('role', 'status');
		const inputs = group.units.map((unit, i) => {
			const input = el('input', { type: 'text', id: `${id}-${i}`, inputMode: 'decimal', autocomplete: 'off', enterKeyHint: 'done' });
			// Tapping a box picks up what's in it, so typing replaces it
			input.addEventListener('focus', () => setTimeout(() => { if (document.activeElement === input) input.select(); }, 0));
			input.addEventListener('keydown', e => { if (e.key === 'Enter') input.blur(); });  // puts a phone's keyboard away
			input.addEventListener('input', () => update(input));
			return input;
		});

		// The boxes other than the one being typed in
		function update(typed) {
			const from = group.units[inputs.indexOf(typed)], value = Units.read(typed.value), empty = /^\s*[-−–]?\s*$/.test(typed.value);
			inputs.forEach((input, i) => {
				input.classList.toggle('bad', input === typed && value === null && !empty);
				if (input !== typed) input.value = value === null ? '' : Units.write(Units.convert(value, from, group.units[i]));
			});
			const tooCold = value !== null && group.coldest !== undefined && Units.convert(value, from, group.units[0]) < group.coldest - 1e-9;
			status.textContent = value === null && !empty ? 'Type a number, like 1250.5.' : tooCold ? 'Nothing can be that cold. Absolute zero is −273.15 °C.' : '';
		}

		inputs[0].value = Units.write(group.start === undefined ? 1 : group.start);
		update(inputs[0]);
		const unitBoxes = group.units.map((unit, i) => {
			const label = el('label', { htmlFor: inputs[i].id }, unit.name, ...(unit.symbol === unit.name.toLowerCase() ? [] : [' ', el('span', { className: 'symbol', textContent: unit.symbol })]));  // not "Bar bar"
			if (group.coldest === undefined) return el('div', {}, label, inputs[i]);
			// A phone's number pad has no minus sign, so temperatures get a button for it
			const minus = el('button', { type: 'button', className: 'minus', textContent: '±' });
			minus.setAttribute('aria-label', `Switch ${unit.name} between above and below zero`);
			minus.addEventListener('mousedown', e => e.preventDefault());  // the keyboard stays up
			minus.addEventListener('click', () => {
				inputs[i].value = /^\s*[-−–]/.test(inputs[i].value) ? inputs[i].value.replace(/^\s*[-−–]/, '') : '-' + inputs[i].value;
				update(inputs[i]);
			});
			return el('div', {}, label, el('div', { className: 'signed' }, inputs[i], minus));
		});
		const made = el('section', {}, ...(group.title ? [el('h2', { textContent: group.title })] : []), el('div', { className: 'unit-boxes' }, ...unitBoxes), status);
		made.setAttribute('aria-label', group.title || kindName);
		return made;
	}

	const showKind = () => { const picked = document.querySelector('[name="view"]:checked').value; for (const { id } of Units.KINDS) $(`kind-${id}`).hidden = id !== picked; };
	$('kinds').addEventListener('change', showKind);
	showKind();
})();
