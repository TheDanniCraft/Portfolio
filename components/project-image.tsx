import Image from "next/image";
import type { Project } from "@/lib/projects";

type ProjectImageProps = {
	project: Pick<Project, "image" | "imageAlt" | "artwork">;
	sizes: string;
	priority?: boolean;
	className?: string;
};

export function ProjectImage({ project, sizes, priority = false, className = "" }: ProjectImageProps) {
	const { artwork, image, imageAlt } = project;
	const isMark = artwork.kind === "mark";

	return (
		<div className={`relative aspect-[1200/630] overflow-hidden ${className}`} style={{ backgroundColor: artwork.background }}>
			<div className={isMark ? "absolute inset-x-0 inset-y-[9%]" : "absolute inset-0"}>
				<Image
					alt={imageAlt}
					className={isMark ? "object-contain" : "object-cover"}
					fetchPriority={priority ? "high" : undefined}
					fill
					priority={priority}
					sizes={sizes}
					src={image}
					style={{ objectPosition: artwork.position, imageRendering: artwork.pixelated ? "pixelated" : undefined }}
					unoptimized={artwork.pixelated}
				/>
			</div>
		</div>
	);
}
