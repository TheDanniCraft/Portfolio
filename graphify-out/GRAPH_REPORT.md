# Graph Report - prs  (2026-12-30)

## Corpus Check
- 201 files · ~81,119 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1488 nodes · 2693 edges · 88 communities (77 shown, 11 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 12 edges (avg confidence: 0.82)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `35c0b1dc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_Community 14|Community 14]]
- [[_COMMUNITY_Community 15|Community 15]]
- [[_COMMUNITY_Community 16|Community 16]]
- [[_COMMUNITY_Community 17|Community 17]]
- [[_COMMUNITY_Community 18|Community 18]]
- [[_COMMUNITY_Community 19|Community 19]]
- [[_COMMUNITY_Community 20|Community 20]]
- [[_COMMUNITY_Community 21|Community 21]]
- [[_COMMUNITY_Community 22|Community 22]]
- [[_COMMUNITY_Community 23|Community 23]]
- [[_COMMUNITY_Community 24|Community 24]]
- [[_COMMUNITY_Community 25|Community 25]]
- [[_COMMUNITY_Community 26|Community 26]]
- [[_COMMUNITY_Community 27|Community 27]]
- [[_COMMUNITY_Community 28|Community 28]]
- [[_COMMUNITY_Community 29|Community 29]]
- [[_COMMUNITY_Community 30|Community 30]]
- [[_COMMUNITY_Community 31|Community 31]]
- [[_COMMUNITY_Community 32|Community 32]]
- [[_COMMUNITY_Community 33|Community 33]]
- [[_COMMUNITY_Community 34|Community 34]]
- [[_COMMUNITY_Community 35|Community 35]]
- [[_COMMUNITY_Community 36|Community 36]]
- [[_COMMUNITY_Community 37|Community 37]]
- [[_COMMUNITY_Community 38|Community 38]]
- [[_COMMUNITY_Community 39|Community 39]]
- [[_COMMUNITY_Community 40|Community 40]]
- [[_COMMUNITY_Community 41|Community 41]]
- [[_COMMUNITY_Community 42|Community 42]]
- [[_COMMUNITY_Community 43|Community 43]]
- [[_COMMUNITY_Community 44|Community 44]]
- [[_COMMUNITY_Community 45|Community 45]]
- [[_COMMUNITY_Community 46|Community 46]]
- [[_COMMUNITY_Community 47|Community 47]]
- [[_COMMUNITY_Community 48|Community 48]]
- [[_COMMUNITY_Community 49|Community 49]]
- [[_COMMUNITY_Community 50|Community 50]]
- [[_COMMUNITY_Community 51|Community 51]]
- [[_COMMUNITY_Community 52|Community 52]]
- [[_COMMUNITY_Community 53|Community 53]]
- [[_COMMUNITY_Community 54|Community 54]]
- [[_COMMUNITY_Community 55|Community 55]]
- [[_COMMUNITY_Community 56|Community 56]]
- [[_COMMUNITY_Community 57|Community 57]]
- [[_COMMUNITY_Community 58|Community 58]]
- [[_COMMUNITY_Community 59|Community 59]]
- [[_COMMUNITY_Community 60|Community 60]]
- [[_COMMUNITY_Community 61|Community 61]]
- [[_COMMUNITY_Community 62|Community 62]]
- [[_COMMUNITY_Community 63|Community 63]]
- [[_COMMUNITY_Community 64|Community 64]]
- [[_COMMUNITY_Community 65|Community 65]]
- [[_COMMUNITY_Community 66|Community 66]]
- [[_COMMUNITY_Community 67|Community 67]]
- [[_COMMUNITY_Community 68|Community 68]]
- [[_COMMUNITY_Community 69|Community 69]]
- [[_COMMUNITY_Community 70|Community 70]]
- [[_COMMUNITY_Community 72|Community 72]]
- [[_COMMUNITY_Community 74|Community 74]]
- [[_COMMUNITY_Community 75|Community 75]]
- [[_COMMUNITY_Community 78|Community 78]]
- [[_COMMUNITY_Community 79|Community 79]]
- [[_COMMUNITY_Community 80|Community 80]]
- [[_COMMUNITY_Community 81|Community 81]]
- [[_COMMUNITY_Community 82|Community 82]]
- [[_COMMUNITY_Community 83|Community 83]]
- [[_COMMUNITY_Community 85|Community 85]]
- [[_COMMUNITY_Community 86|Community 86]]
- [[_COMMUNITY_Community 87|Community 87]]
- [[_COMMUNITY_Community 88|Community 88]]
- [[_COMMUNITY_Community 89|Community 89]]
- [[_COMMUNITY_Community 90|Community 90]]
- [[_COMMUNITY_Community 91|Community 91]]

## God Nodes (most connected - your core abstractions)
1. `pageMetadata()` - 27 edges
2. `prefersReducedMotion()` - 20 edges
3. `app/layout.tsx` - 19 edges
4. `useMediaQuery()` - 17 edges
5. `compilerOptions` - 16 edges
6. `compilerOptions` - 16 edges
7. `compilerOptions` - 16 edges
8. `LegalPage()` - 14 edges
9. `StickerKind` - 14 edges
10. `next` - 14 edges

## Surprising Connections (you probably didn't know these)
- `WorkPage()` --calls--> `ProjectImage()`  [EXTRACTED]
  app/work/page.tsx → components/project-image.tsx
- `npm.exclude` --extends--> `next`  [EXTRACTED]
  .vscode/settings.json → package.json
- `generateMetadata()` --calls--> `pageMetadata()`  [EXTRACTED]
  app/websites/[slug]/page.tsx → lib/metadata.ts
- `IndustryPage()` --calls--> `industryExample()`  [EXTRACTED]
  app/websites/[slug]/page.tsx → lib/industries.ts
- `IndustryPage()` --calls--> `industryJsonLd()`  [EXTRACTED]
  app/websites/[slug]/page.tsx → lib/structured-data.ts

## Communities (88 total, 11 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.06
Nodes (31): ignoreScripts, name, packageManager, private, trustedDependencies, version, @babel/core, c15t (+23 more)

### Community 1 - "Community 1"
Cohesion: 0.13
Nodes (15): contact/page.tsx, ContactTile, contactTiles, metadata, work/page.tsx, FilterId, WorkPage(), FooterColumn (+7 more)

### Community 2 - "Community 2"
Cohesion: 0.25
Nodes (5): about/page.tsx, health/route.ts, dynamic, next, npm.exclude

### Community 3 - "Community 3"
Cohesion: 0.07
Nodes (37): capResponseSchema, inquirySchema, submitInquiry(), SubmitInquiryResult, ChatwootEnvironment, chatwootEnvironmentSchema, ChatwootRequestError, contactCreateSchema (+29 more)

### Community 4 - "Community 4"
Cohesion: 0.12
Nodes (22): cookies/page.tsx, CookiesPage(), metadata, StorageServiceCard(), storageServices, ConsentInterface(), consentMode, CookiePreferencesButton() (+14 more)

### Community 5 - "Community 5"
Cohesion: 0.07
Nodes (28): additionalBranchPrefix, branchPrefix, commitMessageAction, commitMessageExtra, commitMessagePrefix, commitMessageTopic, dependencyDashboard, enabledManagers (+20 more)

### Community 6 - "Community 6"
Cohesion: 0.07
Nodes (28): dependencies, c15t, @c15t/nextjs, cap-widget, embla-carousel, embla-carousel-react, @gravity-ui/icons, @heroui-pro/react (+20 more)

### Community 7 - "Community 7"
Cohesion: 0.07
Nodes (28): dependencies, c15t, cap-widget, embla-carousel, embla-carousel-react, @gravity-ui/icons, gsap, @heroui-pro/react (+20 more)

### Community 8 - "Community 8"
Cohesion: 0.10
Nodes (20): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+12 more)

### Community 10 - "Community 10"
Cohesion: 0.13
Nodes (16): imprint/page.tsx, ImprintPage(), metadata, privacy/page.tsx, metadata, PrivacyPage(), privacy-requests/page.tsx, metadata (+8 more)

### Community 11 - "Community 11"
Cohesion: 0.33
Nodes (5): cap-widget, CapWidgetAttributes, IntrinsicElements, JSX, react

### Community 12 - "Community 12"
Cohesion: 0.20
Nodes (10): devDependencies, @babel/core, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, @types/node, @types/react (+2 more)

### Community 13 - "Community 13"
Cohesion: 0.25
Nodes (7): deploy, startCommand, packages, bun, node, provider, $schema

### Community 14 - "Community 14"
Cohesion: 0.27
Nodes (9): background_color, description, display, icons, id, name, short_name, start_url (+1 more)

### Community 18 - "Community 18"
Cohesion: 0.06
Nodes (31): Certificate(), Papers(), Programme(), Logo(), award, certification, courses, Experience (+23 more)

### Community 19 - "Community 19"
Cohesion: 0.08
Nodes (31): BuildPlug(), days, BuildPlugPhone(), PhoneNote, rows, Options, Places, PlugHandle (+23 more)

### Community 20 - "Community 20"
Cohesion: 0.09
Nodes (22): BuildDeck(), colourNames, KeyProps, pieceColours, pressed, surprises, Sweep, useTimeout() (+14 more)

### Community 21 - "Community 21"
Cohesion: 0.17
Nodes (10): dealIn(), dealOut(), makePhotosMovable(), photosIn(), wait(), whenLoaded(), Card, Hand (+2 more)

### Community 22 - "Community 22"
Cohesion: 0.13
Nodes (27): clamp(), findParts(), hang(), hangBadge(), measureStrap(), Part(), badgePose(), clamp() (+19 more)

### Community 23 - "Community 23"
Cohesion: 0.07
Nodes (29): dependencies, c15t, @c15t/nextjs, cap-widget, embla-carousel, embla-carousel-react, @gravity-ui/icons, gsap (+21 more)

### Community 24 - "Community 24"
Cohesion: 0.16
Nodes (12): GlueMark(), fitSticker(), useStickerHosts(), StickerLayer(), ShredderState, StickerShredder(), useGreeter(), useStickers() (+4 more)

### Community 25 - "Community 25"
Cohesion: 0.44
Nodes (7): prefersReducedMotion(), animateFold(), findFace(), liftSticker(), peelAway(), stickDown(), StickerPose

### Community 26 - "Community 26"
Cohesion: 0.23
Nodes (10): generateMetadata(), PageProps, ExampleFolders(), ExampleFolder(), ExampleLink(), Example, examples, exampleUrl() (+2 more)

### Community 27 - "Community 27"
Cohesion: 0.15
Nodes (11): StickerKind, LiftedSticker, PlacedSticker(), PlacedStickerProps, centers, StickerFace(), instructions, newsText() (+3 more)

### Community 28 - "Community 28"
Cohesion: 0.17
Nodes (14): addSticker(), clamp(), moveSticker(), parseStickers(), PlacedSticker, pointInHost(), removeSticker(), sticker (+6 more)

### Community 29 - "Community 29"
Cohesion: 0.05
Nodes (53): capResponseSchema, submitInquiry(), SubmitInquiryResult, tokenSchema, EnquiryDesk(), Status, ReceiptPrinter(), ReceiptPrinterProps (+45 more)

### Community 30 - "Community 30"
Cohesion: 0.04
Nodes (45): additionalBranchPrefix, branchPrefix, commitMessageAction, commitMessageExtra, commitMessagePrefix, commitMessageTopic, dependencyDashboard, enabledManagers (+37 more)

### Community 31 - "Community 31"
Cohesion: 0.17
Nodes (22): BuildGame(), drawBox(), drawCloud(), drawGame(), drawRunner(), picture, coinsBetween(), coinsOnCourse (+14 more)

### Community 32 - "Community 32"
Cohesion: 0.05
Nodes (42): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+34 more)

### Community 33 - "Community 33"
Cohesion: 0.11
Nodes (22): NotFound(), app/page.tsx, Home(), metadata, [slug]/page.tsx, generateMetadata(), PageProps, ProjectCaseStudy() (+14 more)

### Community 34 - "Community 34"
Cohesion: 0.15
Nodes (20): matColors, ProjectCard(), ProjectCardProps, ProjectGrid(), featured, ProjectShelf(), CaseStudy, filterProjects() (+12 more)

### Community 35 - "Community 35"
Cohesion: 0.20
Nodes (14): app_globals, app/layout.tsx, inter, metadata, RootLayout(), viewport, ConsentManager(), Providers() (+6 more)

### Community 36 - "Community 36"
Cohesion: 0.21
Nodes (13): drawHand(), OffAirPhoto, offAirPhotos, Deal, dealHand(), DealPhoto, pickFresh(), pickOne() (+5 more)

### Community 37 - "Community 37"
Cohesion: 0.19
Nodes (13): buildTimelines(), Callbacks, colourPlan, drawSketch(), PenMove, scattered, stepStarts, svgNode() (+5 more)

### Community 38 - "Community 38"
Cohesion: 0.18
Nodes (18): bringsStar(), findCaught(), landsByItself(), Point, between(), catchFlying(), createFlyingSticker(), Flying (+10 more)

### Community 39 - "Community 39"
Cohesion: 0.18
Nodes (11): devDependencies, @babel/core, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, @types/bun, @types/node (+3 more)

### Community 40 - "Community 40"
Cohesion: 0.08
Nodes (27): BuildBot(), Entry, Question, questions, start, ExampleProps, Name, names (+19 more)

### Community 41 - "Community 41"
Cohesion: 0.19
Nodes (10): colors, TestBars(), Hero(), lightColor, HeroTestCard(), edgeLayers, NameBadge(), availability (+2 more)

### Community 42 - "Community 42"
Cohesion: 0.27
Nodes (12): changeStickers(), forgetNews(), getGreeter(), getOwnStickers(), getState(), listeners, readStorage(), serverState (+4 more)

### Community 43 - "Community 43"
Cohesion: 0.10
Nodes (27): measure(), LogoPuzzle(), LogoYard(), createYard(), LoosePart, YardControls, YardEvents, DragHandlers (+19 more)

### Community 44 - "Community 44"
Cohesion: 0.15
Nodes (26): listenForDrag(), addUnlock(), bookPages, countFound(), discoveries, discoveriesFrom(), discoveryOf(), isDiscovery() (+18 more)

### Community 45 - "Community 45"
Cohesion: 0.14
Nodes (18): metadata, JsonLd(), metadata, Enquiry(), Toolbox(), aboutJsonLd, absolute(), breadcrumbJsonLd() (+10 more)

### Community 46 - "Community 46"
Cohesion: 0.21
Nodes (14): allRanges, allSeries, BuildSensors(), chart, gridValues, heightOf(), ranges, useMorph() (+6 more)

### Community 47 - "Community 47"
Cohesion: 0.25
Nodes (8): scripts, build, dev, lint, og, start, test, typecheck

### Community 48 - "Community 48"
Cohesion: 0.17
Nodes (11): caprasimo, gaegu, ProjectScene(), leaves, LemonSlice(), pieces, Plate(), scales (+3 more)

### Community 49 - "Community 49"
Cohesion: 0.07
Nodes (27): Fact, facts, Picture, lights, LightSculptures(), sculptures, people, PeopleIMet() (+19 more)

### Community 50 - "Community 50"
Cohesion: 0.19
Nodes (12): pressBars(), makeMovable(), squashLetters(), FrameTask, runFrame(), runTask(), startTask(), stopTask() (+4 more)

### Community 51 - "Community 51"
Cohesion: 0.25
Nodes (4): CvLink(), CvPages, loadPages(), navItems

### Community 52 - "Community 52"
Cohesion: 0.32
Nodes (9): BuildPin(), scrollToPanel(), approach(), clamp(), currentStep(), pinProgress(), trackOffset(), PinnedFrame (+1 more)

### Community 53 - "Community 53"
Cohesion: 0.48
Nodes (3): ThemeSwitch(), TouchWord(), useMounted()

### Community 54 - "Community 54"
Cohesion: 0.12
Nodes (17): engines, node, ignoreScripts, name, packageManager, private, trustedDependencies, version (+9 more)

### Community 55 - "Community 55"
Cohesion: 0.08
Nodes (24): Chatwoot inquiry inbox, Coolify deployment, Dependency updates and CI, Example sites, Local development, Preview deployments, Privacy preferences, Production environment (+16 more)

### Community 56 - "Community 56"
Cohesion: 0.18
Nodes (8): SectionHeading(), SectionHeadingProps, MovingRow(), MovingRowProps, OffAir(), PhotoTable(), rows, Tool

### Community 57 - "Community 57"
Cohesion: 0.29
Nodes (7): LOADING_SERVICE_STATUS, serviceStatusBadge, ServiceStatusSummary, SummaryStatus, down, up, UNKNOWN_SERVICE_STATUS

### Community 58 - "Community 58"
Cohesion: 0.16
Nodes (10): BuildExamples(), BuildScreens(), cards, BuildTrack(), ExampleStack(), Folder, FolderStack(), useFolderStack() (+2 more)

### Community 59 - "Community 59"
Cohesion: 0.60
Nodes (3): Layout, isFlapTucked(), slideProgress()

### Community 60 - "Community 60"
Cohesion: 0.22
Nodes (8): describeRequest(), PartProps, SceneStage(), SceneStageProps, steps, times, useSceneTimeline(), SketchKind

### Community 61 - "Community 61"
Cohesion: 0.18
Nodes (11): devDependencies, @babel/core, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, @types/bun, @types/node (+3 more)

### Community 62 - "Community 62"
Cohesion: 0.31
Nodes (7): burstSize(), dominantColors(), pickWeighted(), known, readColors(), stickerColors(), toDataUrl()

### Community 63 - "Community 63"
Cohesion: 0.33
Nodes (6): vulnerabilityAlerts, groupName, labels, minimumReleaseAge, prCreation, schedule

### Community 64 - "Community 64"
Cohesion: 0.22
Nodes (7): BookingButton(), State, CopyButton(), ServiceStatusLink(), columns, [mailbox, domain], OPEN_CONSENT_PREFERENCES_EVENT

### Community 65 - "Community 65"
Cohesion: 0.25
Nodes (7): Coverage evidence and affected selection, Development and merge gates, Learning and test strength, Measured parallel execution, Portal release readiness, Suite ownership and splitting, Testing and execution policy

### Community 66 - "Community 66"
Cohesion: 0.25
Nodes (8): scripts, build, dev, lint, og, start, test, typecheck

### Community 67 - "Community 67"
Cohesion: 0.13
Nodes (14): deploy, startCommand, packages, bun, node, provider, $schema, deploy (+6 more)

### Community 68 - "Community 68"
Cohesion: 0.67
Nodes (3): overrides, @typescript-eslint/typescript-estree, minimatch

### Community 69 - "Community 69"
Cohesion: 0.67
Nodes (3): overrides, @typescript-eslint/typescript-estree, minimatch

### Community 70 - "Community 70"
Cohesion: 0.14
Nodes (16): llms.txt/route.ts, dynamic, robots(), pictures, sitemap(), industries, Industry, industryExample() (+8 more)

### Community 72 - "Community 72"
Cohesion: 0.29
Nodes (7): scripts, build, dev, lint, postinstall, start, typecheck

### Community 74 - "Community 74"
Cohesion: 0.33
Nodes (5): Development tooling, Feature workflow, Graph discovery and refresh, Installed setup, Reproduce through CLI commands

### Community 75 - "Community 75"
Cohesion: 0.33
Nodes (6): vulnerabilityAlerts, groupName, labels, minimumReleaseAge, prCreation, schedule

### Community 78 - "Community 78"
Cohesion: 0.50
Nodes (3): 2026-10-13 — Bootstrap branch baseline, Entry template, Test execution learning

### Community 79 - "Community 79"
Cohesion: 0.50
Nodes (3): eslintConfig, eslint, eslint-config-next

### Community 80 - "Community 80"
Cohesion: 0.40
Nodes (4): Graph-first source discovery, Spec Kit and quality policy, Graph-first source discovery, Spec Kit and quality policy

### Community 81 - "Community 81"
Cohesion: 0.40
Nodes (4): movedFiles, nextConfig, movedFiles, nextConfig

### Community 82 - "Community 82"
Cohesion: 0.67
Nodes (3): overrides, figlet, tar

### Community 83 - "Community 83"
Cohesion: 0.50
Nodes (4): extends, extends, config:recommended, extends

## Knowledge Gaps
- **602 isolated node(s):** `eslintConfig`, `movedFiles`, `nextConfig`, `name`, `version` (+597 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `pageMetadata()` connect `Community 33` to `Community 1`, `Community 34`, `Community 35`, `Community 4`, `Community 70`, `Community 10`, `Community 45`, `Community 26`?**
  _High betweenness centrality (0.141) - this node is a cross-community bridge._
- **Why does `@heroui-pro/react` connect `Community 54` to `Community 0`, `Community 35`?**
  _High betweenness centrality (0.122) - this node is a cross-community bridge._
- **Why does `app/layout.tsx` connect `Community 35` to `Community 1`, `Community 2`, `Community 33`, `Community 4`, `Community 3`, `Community 70`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **What connects `eslintConfig`, `movedFiles`, `nextConfig` to the rest of the system?**
  _602 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.0625 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.1323529411764706 - nodes in this community are weakly interconnected._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._