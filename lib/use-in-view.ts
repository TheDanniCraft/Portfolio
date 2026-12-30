"use client";

import { type RefObject, useEffect, useState } from "react";

/** True while at least a part of the element is on screen. Moving pictures rest while it is false. */
export function useInView(ref: RefObject<Element | null>, threshold = 0.15) {
	const [isInView, setIsInView] = useState(false);

	useEffect(() => {
		if (!ref.current) return;
		const observer = new IntersectionObserver(([entry]) => setIsInView(entry.isIntersecting), { threshold });
		observer.observe(ref.current);
		return () => observer.disconnect();
	}, [ref, threshold]);

	return isInView;
}
