import { Caprasimo, Gaegu } from "next/font/google";
import { ZitrellaPicture, ZitrellaShapes } from "@/components/home/scene-art";
import { SceneStage } from "@/components/home/scene-stage";

const caprasimo = Caprasimo({ variable: "--font-caprasimo", weight: "400", subsets: ["latin"], preload: false });
const gaegu = Gaegu({ variable: "--font-gaegu", weight: "700", subsets: ["latin"], preload: false });

export function ProjectScene() {
	return (
		<SceneStage className={`${caprasimo.variable} ${gaegu.variable}`} picture={<ZitrellaPicture />}>
			<ZitrellaShapes />
		</SceneStage>
	);
}
