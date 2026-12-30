import { BuildTrack } from "@/components/home/build-track";
import { Enquiry } from "@/components/home/enquiry";
import { ExampleFolders } from "@/components/home/example-folders";
import { Hero } from "@/components/home/hero";
import { LogoPuzzle } from "@/components/home/logo-puzzle";
import { OffAir } from "@/components/home/off-air";
import { ProjectScene } from "@/components/home/project-scene";
import { ProjectShelf } from "@/components/home/project-shelf";
import { Toolbox } from "@/components/home/toolbox";
import { JsonLd } from "@/components/json-ld";
import { pageMetadata, pages } from "@/lib/metadata";
import { personJsonLd, websiteJsonLd } from "@/lib/structured-data";

export const metadata = pageMetadata(pages.home);

export default function HomePage() {
	return (
		<>
			<JsonLd data={[personJsonLd, websiteJsonLd]} />
			<Hero />
			<ProjectScene />
			<BuildTrack />
			<ExampleFolders />
			<ProjectShelf />
			<Enquiry />
			<Toolbox />
			<OffAir />
			<LogoPuzzle />
		</>
	);
}
