const colors = ["bg-bone", "bg-yellow", "bg-aqua", "bg-pink", "bg-red", "bg-plum"];

/** The colour bars of a TV test picture, the signature of the site. */
export function TestBars({ className = "", barClassName = "" }: { className?: string; barClassName?: string }) {
	return (
		<span aria-hidden className={`flex ${className}`}>
			{colors.map((color) => (
				<i className={`flex-1 ${color} ${barClassName}`} key={color} />
			))}
		</span>
	);
}
