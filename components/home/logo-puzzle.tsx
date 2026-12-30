import { LogoYard } from "@/components/home/logo-yard";

export function LogoPuzzle() {
	return (
		<section aria-labelledby='logo-title' className='relative pb-(--section-gap)' data-sticker-host='logo-puzzle' id='logo'>
			<div className='page-wrap'>
				<LogoYard />
			</div>
		</section>
	);
}
