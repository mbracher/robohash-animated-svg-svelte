export function avatarTiming(controlId: string, startOnLoad: boolean, clickable: boolean) {
	if (typeof controlId !== 'string' || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(controlId)) {
		throw new Error(
			'Use a unique SVG controlId with letters, digits and underscores, starting with a letter or underscore.'
		);
	}
	const begin =
		(startOnLoad ? '0s;' : '') +
		controlId +
		'.robotstart' +
		(clickable ? ';' + controlId + '_play.click' : '');
	const end = controlId + '.robotstop' + (clickable ? ';' + controlId + '_stop.click' : '');

	return { begin, end };
}

// Apply the same SVG event references to the selected parts at render time.
export function withTiming(part: string, begin: string, end: string) {
	return part.replace(
		/<(animateTransform|animateMotion|animate|set) /g,
		`<$1 begin="${begin}" end="${end}" restart="whenNotActive" `
	);
}
