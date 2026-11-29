# Mainland China Architecture Revision Atlas

Draft for review · 30 November 2026 · Proposed project home `HTML/`

## Purpose

Help readers with little or no architecture training understand how a building project works in Mainland China, look up unfamiliar terms, and remember what they learn. A reader should be able to answer three questions after a short lesson. What does this mean, where does it matter, and what document or person would I check next?

The pilot serves curious non-specialists, students, and new practice staff. Use plain Simplified Chinese for the interface and lessons, with English equivalents and acronyms as search aliases where the source supports them. Begin with a familiar question or a picture. Introduce statutory terminology as the reader needs it.

The product scope is learning, reference, and revision using fictional examples. Formal exam mapping, live project submissions, professional determinations, accounts, and cross-device sync are outside the pilot.

## 1. Navigation approach

| Approach considered | Trade-off |
|---|---|
| Topic library | Good for someone who already knows a term like `容积率`. A beginner has to work out where that term fits in a project. |
| Guided project course | Gives a beginner a clear starting point. A fixed lesson order adds friction for readers returning to look up one subject. |
| **Topics and project stages (proposed)** | Two routes open the same lessons. A small amount of editorial tagging lets readers enter with either a subject or a question about what happens next. |

The Hong Kong atlas provides an example of two entry points feeding a shared lesson catalogue, with illustrated lessons, source-linked practice, and browser-local progress. The Mainland project-stage route follows the China master skill’s lifecycle. All lessons, examples, categories, diagrams, and reference records draw on Mainland sources. [HK atlas specification](../../Skills-Architects-HK/HTML/SPEC.md) · [Mainland master skill, §§4–8](../mainland-architect-master/SKILL.md)

## 2. Site structure

Global navigation exposes **按主题**, **按项目阶段**, **图解**, **练习**, **术语与资料**, and **我的复习**. Search is available on every page. The homepage offers both routes together and a **第一次了解建筑项目** shortcut into the first project stage.

| Page | What the reader can do |
|---|---|
| **Home** `index.html` | Pick a topic or project stage, search a term, or resume a lesson or exercise. |
| **By topic** `topics/` → group → topic | Browse six subject groups. Each topic gives a plain-language question, a short overview, available lessons or a reviewed reading pointer, and related topics. |
| **By project stage** `stages/` → stage | Follow `方案设计 → 初步设计 → 施工图设计 → 施工配合 → 竣工联合验收/备案`. Each stage explains key decisions, responsible parties, records and next steps. Show pre-construction review and permitting as gates, plus conditional or parallel dependencies where applicable. |
| **Lesson** `lessons/<id>/` | Read an everyday explanation, see an annotated visual or worked example, check the common misconception, try a recall prompt, and inspect the source. Open the same lesson URL from any route. |
| **Visual atlas** `explore/` | Open four focused views covering planning indicators, documents and standards, the project lifecycle, and acceptance and handover. |
| **Practice** `practice/` | Start a set from a topic, stage, lesson, or retry queue. Get feedback and see a summary at the end. |
| **Reference** `reference/` | Look up glossary entries, document identifiers, issuing bodies, and review or acceptance roles. View related lessons and the basis or scope of each source. |
| **My revision** `revision/` | Resume a lesson or unfinished set, reopen bookmarks, see studied lessons, and retry questions. An empty state links to both entry routes. |

### Topic catalogue

All **45 canonical sub-skills** have one home in the catalogue. A topic can appear in several stages. The names below are canonical IDs with the common `cn-` prefix omitted.

| Subject group | Sub-skills |
|---|---|
| **建筑入门与方案设计** · 5 | `architect-foundations`, `design-theory`, `building-programming`, `building-typology`, `concept-design` |
| **土地、规划与既有建筑** · 6 | `spatial-planning`, `lease-compliance`, `heritage-conservation`, `alterations-additions`, `minor-works`, `unauthorised-building-works` |
| **建筑规范、技术与性能** · 11 | `building-codes`, `fire-life-safety`, `accessibility-design`, `building-sustainability`, `building-envelope`, `daylighting-design`, `acoustic-design`, `structural-systems`, `building-services`, `material-selection`, `mic-dfma` |
| **报批、消防与竣工验收** · 4 | `consent-scheduling`, `fire-acceptance-closeout`, `op-submission-strategy`, `certificate-of-compliance` |
| **出图、施工与交付** · 10 | `construction-documentation`, `plan-of-work`, `deliverables-workstages`, `site-establishment`, `construction-programme`, `site-supervision`, `construction-health-safety`, `traffic-coordination`, `telecom-coordination`, `practical-completion-snagging` |
| **计算、采购与执业管理** · 9 | `architect-calculator`, `procurement-strategy`, `tender-contract-administration`, `cost-consultancy`, `project-management`, `fee-proposal-strategy`, `cashflow-debt-recovery`, `project-resource-levelling`, `professional-indemnity` |

Use the master skill’s primary and secondary topic routing to link related concepts, such as planning sunlight spacing (`日照间距`) and indoor daylight (`采光`). The legacy fire sub-skill alias resolves to the canonical fire acceptance topic. [Master routing](../mainland-architect-master/SKILL.md#5b-multi-skill-priority-overlapping-topics) · [Sub-skills](../mainland-architect-master/subskills/)

## 3. Required interactive systems

| System | Required behavior |
|---|---|
| **Shared lesson index** | Assign stable IDs to topics, lessons, questions, diagram nodes, and sources. A lesson has one primary topic plus related topics and stage tags. Both entry routes resolve to its canonical link and share study status. Returning to an index restores its filters. |
| **Search and filters** | Search Simplified Chinese terms and aliases, available English terms, acronyms and document identifiers. Normalize identifiers such as `GB55037` and `GB 55037`. Group matches into lessons, topics, terms and sources. Combine and clear topic, stage and coverage filters. An empty result shows the active filters and a clear action. |
| **Visual atlas** | Selecting a shape, stage or document reveals a short explanation, its source, and a route to a lesson or reading. Give each view a keyboard-operable list or table with the same information. Preserve the selected item when a reader follows a source and returns. |
| **Recall cards and scored scenarios** | Reveal a recall answer, then mark it `已记住` or `需要复习`. Submit a single-choice scenario to see the reasoning, an explanation of a plausible wrong choice, and a source link. Allow skipping. Report correct out of attempted separately from skipped, self-rated and retired items. |
| **Revision state** | Save bookmarks, explicit study marks, the last lesson, unfinished practice sessions, and the retry queue in the current browser profile and site origin. Resume at the first unanswered question. A successful retry clears that item from the queue and preserves the original session result. If storage is unavailable, study remains usable and the interface explains that progress cannot persist. |
| **Source inspection** | Open a compact source record from a lesson, atlas item or answer. Show issuer, document type, edition, locator, scope, review date and official link where verified. Returning preserves the active question, answer and feedback. |
| **Context and missing evidence** | In applicable examples, show city/district status, stage, use/scale, and which drawings or records are available. With missing city or local evidence, show the national baseline and name the input that would resolve the question. With missing stage, ask which stage the project is at before giving a sequence. Explain how to obtain a missing document or verify a clause. |
| **Accessible interaction** | Support phone and desktop layouts, labelled controls, visible focus, keyboard operation, and feedback conveyed in text. Diagrams and practice are usable without dragging, hover, or colour cues. Lessons and references remain readable when scripting is unavailable. |

### Atlas views

| View | Interaction |
|---|---|
| **看懂地块指标** | Select the land boundary, footprint, total counted floor area, or eligible green area on a fictional plot. Change between two preset massing examples and show how the three ratios change. Label the numerator, denominator, units, and assumed area categories. |
| **规范和文件怎么读** | Select a mandatory general code, a supporting standard, a local supplement, or a project document to see its role. Show a separate detail example labelled `图集` and link from it to the applicable code topic. |
| **项目从方案到竣工** | Select a stage or gate to see its decisions, parties, evidence and dependencies. Show design milestones alongside review, permit and construction activities. Mark the stage sequence as a national teaching pattern. |
| **竣工、消防与移交** | Compare the construction fire review and acceptance or filing lanes, planning verification and joint acceptance/filing, and contractual handover and defects. Use a distinct conditional lane for a public-gathering pre-use/opening check where the example calls for it. |

## 4. Pilot lessons

Publish **eight short lessons**, each with a worked example or diagram, one recall card, one scored scenario, and a source locator. A fictional development can recur across the lifecycle. Use the national baseline and clearly labelled fictional project documents for local-context exercises. Use separate fictional variations when the learning point depends on a different project category. Named-city guidance is a later content expansion. All 45 topics are discoverable at launch. Topics without a lesson show `延伸阅读` where reviewed material is available, or `待编写` with the nearest published topic.

| Lesson | Reader task | Main content source |
|---|---|---|
| **红线与三个规划指标** | Read a plot diagram and identify which areas drive `容积率`, `建筑密度`, and `绿地率`. | [Spatial planning](../mainland-architect-master/subskills/cn-spatial-planning/cn-spatial-planning.md) |
| **建筑面积与计容面积** | Use a fictional area schedule to locate the reported total and the area used in the plot ratio. Identify the local input still needed. | [Building codes](../mainland-architect-master/subskills/cn-building-codes/cn-building-codes.md) · [Area digest](../cn_s_reference/MOHURD/summaries/GB_T_50353_Building_Area_CS.md) |
| **先查哪份规范** | Follow a source hierarchy example and identify the role of a general code, a supporting standard, a local rule, and a `图集`. | [Building codes](../mainland-architect-master/subskills/cn-building-codes/cn-building-codes.md) · [Atlas index](../mainland-architect-master/references/cn-atlas-topic-index.md) |
| **日照与室内采光** | Match a building-spacing question and an indoor-light question to the right kind of study. | [Spatial planning](../mainland-architect-master/subskills/cn-spatial-planning/cn-spatial-planning.md) · [Daylighting](../mainland-architect-master/subskills/cn-daylighting-design/cn-daylighting-design.md) |
| **初步设计做什么决定** | Match early decisions about systems, coordination and cost to the preliminary design stage and its deliverables. | [Plan of work](../mainland-architect-master/subskills/cn-plan-of-work/cn-plan-of-work.md) · [Stage deliverables](../mainland-architect-master/subskills/cn-deliverables-workstages/cn-deliverables-workstages.md) |
| **施工图、审图与施工许可** | Identify which record addresses a drawing comment and which gate is relevant to starting works. | [Construction documentation](../mainland-architect-master/subskills/cn-construction-documentation/cn-construction-documentation.md) · [Approval scheduling](../mainland-architect-master/subskills/cn-consent-scheduling/cn-consent-scheduling.md) |
| **施工变更怎么留痕** | Follow the record from a site question through design response, revised documents and closeout. | [Site supervision](../mainland-architect-master/subskills/cn-site-supervision/cn-site-supervision.md) · [Construction documentation](../mainland-architect-master/subskills/cn-construction-documentation/cn-construction-documentation.md) |
| **消防、竣工验收与移交** | Compare fictional handover records and identify which evidence is needed for each applicable route. | [Fire acceptance](../mainland-architect-master/subskills/cn-fire-acceptance-closeout/cn-fire-acceptance-closeout.md) · [Planning and land closeout](../mainland-architect-master/subskills/cn-certificate-of-compliance/cn-certificate-of-compliance.md) · [Joint acceptance](../mainland-architect-master/subskills/cn-op-submission-strategy/cn-op-submission-strategy.md) · [Contractual handover](../mainland-architect-master/subskills/cn-practical-completion-snagging/cn-practical-completion-snagging.md) |

**Example journey.** A reader searches `计容`, opens the area lesson, and selects each area on a fictional site plan. The scenario asks which missing local document could resolve how an area is counted. The reader opens the source record, returns to the answer, and later retries the question from `我的复习`. The same lesson is available under `方案设计` and `建筑规范、技术与性能`.

## 5. Editorial and technical requirements

- Index glossary terms and source records that appear in the published topic or stage overviews, lessons, practice, atlas views, and reviewed reading pointers. This defines the launch scope for the reference library and search. [Code catalogue](../mainland-architect-master/references/cn-code-catalog.md) · [Glossary seed](../mainland-architect-master/references/domain_terms.json)
- Each published lesson or question records its canonical topic, stage links, source file and section, summary or primary source status, and latest review date. An official source record includes edition, locator, jurisdiction, applicability or transition notes where relevant, and a verified publication link where available. Record the document source separately from editorial explanation and design judgment. Distinguish public official documents, repository digests, atlases, and fictional examples in the reader interface. [Standards library](../mainland-architect-master/SKILL.md#7a-standards-library)
- Verify numeric code conclusions against the applicable official edition and record standard, edition, clause, and check date. Withhold an unsupported numeric answer. Show where a city-specific rule or project record must be checked. Preserve the applicable fire pathway when teaching prerequisites, and teach what evidence is missing rather than offering a shortcut. Use the repo’s templates as examples of record structure for indicators, review comments and acceptance evidence. [Compliance rules](../mainland-architect-master/references/compliance.md) · [Operational intake](../mainland-architect-master/references/operational.md) · [Templates](../mainland-architect-master/references/templates/)
- Keep stable lesson IDs across editorial updates. Track each lesson, question and atlas node’s reliance on sources so a changed source can flag dependent content for re-review. Version questions when their answers change. Preserve historical results and omit retired versions from new practice and retry queues. Publish original explanations, original illustrations and public citation records in the static bundle. Keep repository-only files and private content outside it.
- Proposed delivery follows the HK project’s low-dependency pattern. Keep authored content and the generator under `HTML/`, generate `HTML/public/`, and serve it over local HTTP or a static host. Use Python standard-library generation with HTML, CSS and small JavaScript modules for interaction. Choose final styling and hosting during implementation. [HK build and delivery notes](../../Skills-Architects-HK/HTML/README.md)
- The pilot planning view uses preset fictional examples. Later candidates include a free-input indicator sandbox, building-area exercises with explicit local inclusion assumptions, and a visual comparison of geometric egress proxies with drawn routes. A future calculator would expose its assumptions, units, applicable sources, and limits before showing any result. Engineering and approval determinations stay with the responsible professionals. [Calculator sub-skill](../mainland-architect-master/subskills/cn-architect-calculator/cn-architect-calculator.md)

## 6. Pilot acceptance

1. All 45 canonical topics appear exactly once in the primary catalogue, and each displays its coverage. Each of the five project stages links to at least one taught lesson. Both entry routes reach the same canonical lesson URL and study status.
2. All eight lessons and 16 practice items are published with reviewed sources. All four atlas views support selecting an item, opening its source, and returning to the selection. The terminology and numeric example copy match the lesson’s source status and stated assumptions.
3. A first-time reader can open either route, complete a scenario, inspect its source, reload and resume, then retry a missed answer. Search recognizes `容积率`, `计容`, and `GB55037`, with aliases and coverage filters behaving as specified.
4. A reader using only a keyboard at phone width can navigate, use the atlas’s text equivalent, answer a question, and read feedback. An unavailable storage backend still allows the reader to complete the current exercise.
5. Review the teaching cases against the repository’s golden questions and evals. Include missing city or stage, `日照` and `采光`, `图集` and mandatory clauses, building-area measurement and local FAR inclusion, construction fire acceptance and filing, and statutory versus contractual handover. Inspect the generated site for broken links and use the publication check to flag changed sources before release. [Golden questions](../mainland-architect-master/docs/golden-questions.md) · [Structured evals](../mainland-architect-master/evals/evals.json)
