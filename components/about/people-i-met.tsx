import Image from "next/image";

const people = [
	{ name: "Frank-Walter Steinmeier", role: "German president", src: "/about/met-steinmeier.webp", alt: "Selfie of Daniel and Frank-Walter Steinmeier, both laughing", position: "50% 10%" },
	{ name: "Scott Chacon", role: "Co-founder of GitHub", src: "/off-air/scott-chacon.webp", alt: "Daniel next to Scott Chacon, both smiling", position: "50% 85%" },
	{ name: "John Romero", role: "Co-creator of Doom", src: "/off-air/john-romero.webp", alt: "Daniel next to John Romero, both smiling", position: "52% 50%" },
];

/** Three snapshots of different size on one screen, and a quiet closing tile. */
export function PeopleIMet() {
	return (
		<div className='absolute inset-0 grid grid-cols-6 grid-rows-[1.15fr_1fr] gap-1 bg-black sm:gap-1.5'>
			{people.map((person, index) => (
				<figure className={`relative overflow-hidden ${index === 2 ? "col-span-4" : "col-span-3"}`} key={person.name}>
					<Image alt={person.alt} className='object-cover' fill sizes='(min-width: 1024px) 23vw, 46vw' src={person.src} style={{ objectPosition: person.position }} />
					<figcaption className='absolute bottom-1.5 left-1.5 max-w-[62%] rounded-lg bg-ink px-2 py-1 text-xs leading-tight text-bone sm:bottom-2.5 sm:left-2.5 sm:max-w-[calc(100%-1.25rem)] sm:rounded-xl sm:px-3 sm:py-1.5 sm:text-sm'>
						<span className='block font-bold'>{person.name}</span>
						<span className='max-sm:sr-only'>{person.role}</span>
					</figcaption>
				</figure>
			))}
			<p className='col-span-2 flex items-center justify-center bg-plum p-2 text-center text-sm font-semibold text-bone sm:text-base'>And many more</p>
		</div>
	);
}
