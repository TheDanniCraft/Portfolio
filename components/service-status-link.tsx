"use client";

import { useEffect, useState } from "react";
import { LOADING_SERVICE_STATUS, SERVICE_STATUS_PAGE_URL, type ServiceStatusBadge, UNKNOWN_SERVICE_STATUS } from "@/lib/service-status";

export function ServiceStatusLink() {
	const [status, setStatus] = useState(LOADING_SERVICE_STATUS);

	useEffect(() => {
		const controller = new AbortController();
		fetch("/api/service-status", { signal: controller.signal })
			.then((response) => (response.ok ? (response.json() as Promise<ServiceStatusBadge>) : UNKNOWN_SERVICE_STATUS))
			.then(setStatus)
			.catch(() => {
				if (!controller.signal.aborted) setStatus(UNKNOWN_SERVICE_STATUS);
			});
		return () => controller.abort();
	}, []);

	return (
		<a className='inline-flex min-h-11 items-center gap-2.5 underline-offset-4 hover:underline' href={SERVICE_STATUS_PAGE_URL} rel='noreferrer' target='_blank'>
			<span aria-hidden className='size-3 rounded-full ring-2 ring-white/70' style={{ backgroundColor: status.color }} />
			{status.text}
		</a>
	);
}
