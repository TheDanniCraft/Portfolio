"use client";

import { Button } from "@heroui/react";
import { useTheme } from "next-themes";
import { useMounted } from "@/lib/use-mounted";

export function ThemeSwitch({ withLabel = false }: { withLabel?: boolean }) {
	const { resolvedTheme, setTheme } = useTheme();
	const isLight = useMounted() && resolvedTheme === "light";

	return (
		<Button
			aria-label={withLabel ? undefined : "Lights"}
			// With words on it the button says what it does, so it needs no state on top.
			aria-pressed={withLabel ? undefined : isLight}
			isIconOnly={!withLabel}
			onPress={() => setTheme(isLight ? "dark" : "light")}
			size={withLabel ? "lg" : "sm"}
			variant={withLabel ? "outline" : "ghost"}
		>
			<svg aria-hidden className='size-6!' fill='none' stroke='currentColor' strokeLinecap='round' strokeWidth='2' viewBox='0 0 24 24'>
				<circle cx='12' cy='12' fill={isLight ? "currentColor" : "none"} r='4.6' />
				<path
					className={`origin-center transition-transform duration-500 ease-spring motion-reduce:transition-none ${isLight ? "" : "rotate-[22deg] scale-[0.86] opacity-50"}`}
					d='M12 1.8v2.7M12 19.5v2.7M1.8 12h2.7M19.5 12h2.7M4.8 4.8l1.9 1.9M17.3 17.3l1.9 1.9M4.8 19.2l1.9-1.9M17.3 6.7l1.9-1.9'
				/>
			</svg>
			{withLabel ? (isLight ? "Lights off" : "Lights on") : null}
		</Button>
	);
}
