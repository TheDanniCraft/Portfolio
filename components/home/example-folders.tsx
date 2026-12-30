import { ExampleFolder } from "@/components/home/examples-folder";
import { ExampleStack } from "@/components/home/examples-stack";
import { SectionHeading } from "@/components/section-heading";
import { examples } from "@/lib/examples";

export function ExampleFolders() {
	return (
		<section aria-labelledby='examples-title' className='section-gap relative' data-sticker-host='example-folders' id='examples'>
			<div className='page-wrap'>
				<SectionHeading id='examples-title' title='Four sites to click through.'>
					<p>I made up these businesses, but the sites work. Open a folder and have a look inside.</p>
				</SectionHeading>
				<ExampleStack folders={examples.map((example) => ({ id: example.id, tab: example.tab, color: example.color, content: <ExampleFolder example={example} /> }))} />
			</div>
		</section>
	);
}
