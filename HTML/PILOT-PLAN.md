# Mainland China Architecture Revision Atlas Pilot Implementation Plan

> **For agentic workers:** Use `superpowers:executing-plans` or `superpowers:subagent-driven-development` to implement this plan task by task after the user authorizes implementation. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal** Build a static study site where a beginner can follow a Mainland China project, look up a concept, and practise applying it with source-backed feedback.

**Architecture** A Python build validates curated Mainland content and generates static pages plus public search and activity data. Topic and stage routes resolve to the same lessons. Small browser modules handle search, atlas selection, practice, and browser-local revision.

**Tech stack** Python standard library, HTML, CSS and JavaScript. Use Python `unittest`, Node’s built-in test runner, and Playwright with Chromium for verification.

**Spec** [HTML/SPEC.md](SPEC.md) · Plan draft dated 30 November 2026.

## Global constraints

- Keep project files under `HTML/` and serve only the generated `HTML/public/` over local HTTP or a static host. The generated site must work beneath a URL subdirectory.
- Use plain Simplified Chinese, available English equivalents and acronyms for lookup, and original examples and illustrations. Use the Hong Kong project as a delivery reference. Ground lessons and reference records in the Mainland suite.
- Cover six groups, 45 canonical topics and five project stages. Release eight lessons, 16 practice items and four atlas views. Use `延伸阅读` for reviewed reading without a lesson and `待编写` with a related taught topic elsewhere.
- Use the national baseline and labelled fictional project documents to teach local-context questions. Store progress in the current browser profile and site origin. Named-city guidance, assessment mapping, accounts, live submissions and free-input calculators are outside the pilot.
- Give each lesson, question and atlas node a source trail and stable ID. Record source scope, review and applicability details. When content depends on an official numeric conclusion, record its standard, edition, clause and verification date.
- Support keyboard use, phone layouts, visible focus and text feedback. Lessons and references remain readable without JavaScript. A practice session remains usable when persistent storage is unavailable.

## Review focus

| Risk | Expected result | Check |
|---|---|---|
| A reviewed digest changes at the same path. | Publication reports every affected lesson, question and atlas node for re-review. | Phase 1, `test_reports_all_changed_source_dependents` |
| A reader pastes `GB55037` or combines filters that match different records. | Identifier variants produce equivalent results. Filters apply to the same linked topic/stage context. | Phase 2, `code aliases and combined filters` |
| A question revision changes halfway through a saved session. | Keep prior scored history. Mark a pending outdated item retired and omit that version from the retry queue. | Phase 3, `preserves history when a question changes` |
| Browser storage throws and a learner opens a citation after submitting. | Feedback survives within the page, focus returns to the citation control, and the UI explains that progress is temporary. | Phase 3, `source-return-with-storage-blocked` |
| A copied URL is hosted under a folder and opened directly. | Lesson, atlas, search, and citation links and assets resolve, with the requested selection restored. | Phase 6, `subpath-deep-links` |

## Planned files and shared interfaces

All paths below are relative to `HTML/`. New files are proposed for implementation.

| Path | Responsibility |
|---|---|
| `content/catalogue.json` | Groups, canonical topics, coverage, project stages, cross-links and reviewed reading pointers. |
| `content/lessons.json`, `content/questions.json` | Simplified Chinese lesson content, fictional case context, prompts, answer choices, feedback and source links. |
| `content/references.json`, `content/atlas.json` | Glossary and citation records, internal review evidence, and four authored diagrams with text equivalents. |
| `content/REVIEW.md` | Editorial review decisions and the acceptance cases checked against the Mainland suite. |
| `catalogue.py`, `build_site.py` | Content validation, dependency reporting, static HTML generation and public data export. |
| `assets/site.css`, `assets/search.mjs`, `assets/sources.mjs` | Layout and focus styles, search, and reusable source inspection. |
| `assets/progress.mjs`, `assets/study.mjs`, `assets/atlas.mjs`, `assets/illustrations/` | Revision state transitions, practice and revision screens, atlas controls, and original lesson illustrations. |
| `tests/test_content.py`, `tests/test_site.py`, `tests/search.test.mjs`, `tests/progress.test.mjs`, `tests/journeys.cjs` | Catalogue and publication checks, generated routes, search and progress tests, and browser journeys. |
| `public/`, `README.md` | Generated site and instructions for building, serving and reviewing it. |

**Content contract.** Topics use canonical `cn-*` IDs. The five stage IDs are `scheme`, `preliminary`, `drawings`, `construction`, and `completion`. Lessons use permanent lowercase ASCII slugs, one primary topic, optional related topics and stage IDs. A question has a permanent ID, a positive integer revision, a lesson ID, a kind (`recall` or `scenario`), feedback, and citations. Atlas nodes use stable IDs unique within their view. Lessons, questions and atlas nodes reference sources by ID and locator. Relevant records carry fictional case context, including city/district status, stage, use/scale and available evidence.

**Source contract.** Public records expose title, issuer, type, edition, jurisdiction, locator, scope, review/check date, applicability notes, and verified publication URL when available. Use explicit status where a field is unknown or inapplicable. Internal records also store repository-relative source paths and reviewed SHA-256 fingerprints. Export the public fields only. Build a reverse lookup from source ID to dependent records. A source change triggers review before publishing dependents. A changed question answer requires a revision increase.

**Build and URL contract.** `load_catalogue(content_dir: Path, repo_root: Path, *, profile: str) -> dict` validates and returns the linked content. `build_site(output_dir: Path, *, profile: str) -> None` takes validated content through that loader and renders into the designated generated directory. The CLI defaults to `public/` and the `pilot` profile. Use `--profile preview --output <directory>` for intermediate review. Preview still validates references and freshness for included entries. The pilot profile enforces the full release counts and source requirements. Validate before replacing generated output, and remove only former generated files identified by the build’s output manifest. Generate relative links, including `topics/<group-id>/`, `topics/<group-id>/<topic-id>/`, `stages/<stage-id>/`, `lessons/<lesson-id>/`, `explore/<view-id>/`, and `reference/sources/<source-id>/`. Use `q`, `topic`, `stage`, and `coverage` in query links, and atlas node IDs as URL fragments.

**Browser contracts.** `search(records, { q, topic, stage, coverage })` returns matching records with a kind, title, URL, aliases and applicable topic/stage/coverage contexts. The revision module exposes `createProgress(storage, questionBank)`, where storage implements `getItem` and `setItem` and the bank maps question IDs to current revisions and content. It returns `read()`, `saveLesson(lessonId)`, `toggleBookmark(lessonId)`, `markStudied(lessonId)`, `startSession(questionIds)`, and `recordOutcome(sessionId, questionId, outcome, selectedChoiceId)`. The module owns persistence and revision reconciliation. Practice links use `lesson`, `topic`, `stage` or `retry=1`, one selector per link. Citation controls link to standalone reference pages and enhance to an in-page source panel where scripts are available. Closing the panel restores focus and activity state.

Run implementation checks from `HTML/`. Use a working Python 3 interpreter as `python` in the commands below. Phase 1 verified the Codex workspace-bundled Python 3.12.14. The repo’s `.venv` still points to a Python executable unavailable in this session. Node 24 ran in the planning session. Confirm Playwright and Chromium before the first browser checks. They are verification tools only.

## Phase 1 · Catalogue and publication rules

**Exit gate** A preview validates the six groups, 45 topics and five stages, plus two reviewed lesson records for the first reading journey.

- [x] Write `test_catalogue_covers_canonical_topics_once`, `test_rejects_unknown_links`, `test_requires_citation_for_official_numeric_claim`, and `test_reports_all_changed_source_dependents` in `tests/test_content.py`. Include a source used by a lesson, question and atlas node, and a fixture with a duplicate or alias-only canonical entry.
- [x] Run `python -m unittest discover -s tests -p test_content.py` and confirm the new checks fail before the catalogue validator exists.
- [x] Implement the content and source contracts in `catalogue.py`. Populate topic and stage records. Add the first two lessons by ID from Phase 5 and their reviewed reference inputs. Validate unique IDs, cross-links, source types, review evidence and numeric-citation fields. On a fingerprint mismatch, list all affected content IDs.
- [x] Rerun the content checks. Confirm that preview accepts the reviewed subset, the pilot profile rejects incomplete coverage, and public record projection excludes filesystem paths, private materials and internal review data.

**Phase 1 review record.** The preview is the validated content returned by `load_catalogue(..., profile="preview")`. It contains six groups, 45 topics, five ordered stages, and [the area and handover lessons](content/lessons.json). The area example leaves the full FAR undetermined because its fictional local inputs are missing. The handover example distinguishes the applicable construction fire and opening procedures. Source fingerprints normalize CRLF to LF for text files so the freshness check works across Windows and other checkouts. A source-change fixture reports the dependent lesson, question and atlas node together. Seven catalogue tests and ten existing dispatcher tests passed on Python 3.12.14. The page generator is scheduled for Phase 2.

## Phase 2 · Two reading routes, reference and search

**Exit gate** A learner can open `建筑面积与计容面积` through both entry routes, search `计容`, and inspect its citations. A reader without JavaScript can navigate to lessons and read source pages.

- [x] Write `test_both_routes_use_canonical_lesson`, `test_static_citation_links_resolve`, and `test_public_build_excludes_editorial_inputs` in `tests/test_site.py`. In `tests/search.test.mjs` add `code aliases and combined filters` for `GB55037`, `GB 55037`, an edition-qualified record and incompatible topic/stage combinations. Run the new checks and confirm the absent routes or search behavior fail them.
- [x] Implement the static build and page shell. Generate Home, both indexes, topic and stage details, lesson pages, and Reference. The homepage’s beginner shortcut goes to `scheme`. Stage pages show decisions, parties, evidence and dependencies. Preserve filters in URL state on both index routes. Only link modules and activities available in the preview build.
- [x] Add the glossary, standalone source pages, public search index and shared source panel. Group matches by lesson, topic, term and source. Preserve Chinese text in matching and normalize case and spacing for standard identifiers. Include `容积率`, `计容`, and `GB55037` aliases in the preview. Provide visible filter removal and a link to the static reference list when search scripting is unavailable. Generate links with appropriate relative paths at every page depth.
- [x] Run `python build_site.py --profile preview --output .preview`, the HTML Python suite, and `node --test tests/search.test.mjs`. Serve `.preview` locally. Exercise both paths, return to each filtered list, open a direct lesson URL, and repeat reading and source navigation with JavaScript disabled.

**Phase 2 review record.** The local preview serves the generated `.preview/` directory at [127.0.0.1:8765](http://127.0.0.1:8765/). The Chromium journey in `tests/journeys.cjs` opened the same area lesson through both routes, restored each list’s filters on return, found the lesson through `计容`, and returned focus to the citation after closing its panel. Both reading routes and standalone source pages worked with JavaScript disabled. The tested pages fit a viewport 375 CSS pixels wide. Thirteen HTML Python tests, two search tests, ten repository dispatcher tests and the Chromium journey passed.

## Phase 3 · Practice and browser-local revision

**Exit gate** A reader can answer a scenario, inspect a citation, resume after reload and retry a miss using the same lesson reached from either route.

- [x] Add tests in `tests/progress.test.mjs` for saving a bookmark, opening the next unanswered question, skipping, self-rating, scoring, successful retry preserving history, and `preserves history when a question changes`. Include malformed stored state and storage that throws on read or write. Run `node --test tests/progress.test.mjs` and confirm the new checks fail before implementation.
- [x] Implement versioned browser storage under a site-scoped key derived from the generated site base. Store question ID and revision per session item, selected response and outcome. Count only correct and missed scenarios as attempted. Record recall ratings, skips and retired items separately. Start sessions and retry queues with current question revisions. Preserve historical scores, and retire pending outdated items. Keep studying in memory with a visible persistence message if saving fails.
- [x] Generate `practice/` and `revision/`. Add a reviewed recall card and scenario for each of the first two lessons. Connect scoped practice links, staged recall and scenario feedback, bookmarks, explicit study marks, resume, and the retry queue. Add the homepage’s in-progress and recent lesson links. Keep the submitted feedback rendered when opening the citation panel and capture its trigger so closing it restores focus.
- [x] Rerun progress tests and run `source-return-with-storage-blocked` in `tests/journeys.cjs`. Verify that the panel restores focus and feedback, a reload with storage resumes at the first unanswered item, and a successful retry clears the current queue entry while the original miss remains in its session summary.

**Phase 3 review record.** The local preview serves [练习](http://127.0.0.1:8765/practice/) and [我的复习](http://127.0.0.1:8765/revision/). Each pilot lesson has one scored scenario followed by one recall card. The Chromium journey bookmarked and marked the area lesson as studied through one route, reopened it through the other, inspected a citation, resumed at the first unanswered item after reload, and retried a miss while keeping its original score. The blocked-storage check completed at 375 CSS pixels and confirmed that the citation closed back to the same feedback and focus target. Fourteen HTML Python tests, nine JavaScript tests, ten dispatcher tests and the Chromium journey passed.

## Phase 4 · Four interactive atlas views

**Exit gate** Every view offers an interactive visual and an equivalent keyboard-operable list or table. Both representations open the same source and lesson or reviewed reading.

- [x] Add generated-view checks in `tests/test_site.py` and browser coverage for `atlas-selection-and-source-return` in `tests/journeys.cjs`. Run them before adding the views. Check that a direct URL with a node fragment opens the correct explanation and that Back or Close restores selection.
- [x] Author `content/atlas.json` and implement `explore/` and its views. Connect controls, URL fragments, text equivalents and reusable citations. Show a readable static equivalent before enhancement. Use the following four checks for authored behavior.

  | View and ID | Check |
  |---|---|
  | `看懂地块指标` · `planning-indicators` | Select the land, footprint, counted floor area and eligible green area. For a fictional 2,000 m² site, use examples with 600/700 m² footprints, 2,400/3,500 m² counted floor areas, and 700/600 m² green areas. Switching presets displays FAR 1.20/1.75, coverage 30%/35%, and green ratio 35%/30%. Label each input category and result as illustrative. |
  | `规范和文件怎么读` · `reading-standards` | Distinguish mandatory general codes, supporting standards, local supplements, project records, and `图集`. The detail example links to its code topic and states what it illustrates. |
  | `项目从方案到竣工` · `project-lifecycle` | Show all five stages, the review and construction permit gates, and conditional or parallel dependencies. Each selectable stage or gate gives the parties, evidence and next step. |
  | `竣工、消防与移交` · `completion-and-handover` | In authored examples, distinguish special-project fire review and acceptance, applicable filing and spot checks, and any separately applicable pre-use/opening check. Keep planning verification, joint acceptance/filing, and contractual handover and defects legible as distinct lanes. |

- [x] Rebuild and rerun the site and atlas browser checks. Verify all four views at phone width. Compare each visual and its text equivalent for matching labels, source links and selected details.

**Phase 4 review record.** The [图解 preview](http://127.0.0.1:8765/explore/) contains four views. Diagram controls and text indexes share the same authored node details. Chromium verified fragment deep links, keyboard selection, focus return after closing a citation, and selection after returning from a standalone source page. It also checked both planning presets and verified all four views at 375 CSS pixels, including the static text and both planning tables with JavaScript disabled. Sixteen HTML Python tests, nine JavaScript tests, ten dispatcher tests and the Chromium walkthrough passed.

## Phase 5 · Complete and review the pilot lessons

**Exit gate** Eight lessons, eight recall cards, eight scored scenarios and a reading route from every project stage pass publication validation.

- [x] Add `test_pilot_counts_and_stage_coverage` to `tests/test_content.py`. Run it against the partial catalogue and confirm it reports the missing lessons, practice items and taught stage routes.
- [x] Complete the lesson set in the order below. Give each lesson a source-backed plain-language explanation, a misconception, an original diagram or worked example, one recall card and one scored scenario. Use the templates for fictional records where useful. Verify editions, locators and applicability against official publications when the lesson makes a code claim. Consult a responsible reviewer where authoritative wording or applicability remains unresolved. [Templates](../mainland-architect-master/references/templates/) · [Compliance rules](../mainland-architect-master/references/compliance.md) · [Operational intake](../mainland-architect-master/references/operational.md)

  | Lesson ID | Lesson | Stage |
  |---|---|---|
  | `building-area-and-far` | 建筑面积与计容面积 | `scheme` |
  | `fire-acceptance-and-handover` | 消防、竣工验收与移交 | `completion` |
  | `red-lines-and-indicators` | 红线与三个规划指标 | `scheme` |
  | `which-standard-first` | 先查哪份规范 | `drawings` |
  | `sunlight-and-daylight` | 日照与室内采光 | `scheme` |
  | `preliminary-design-decisions` | 初步设计做什么决定 | `preliminary` |
  | `drawings-review-and-permit` | 施工图、审图与施工许可 | `drawings` |
  | `tracking-site-changes` | 施工变更怎么留痕 | `construction` |

- [x] In `content/REVIEW.md`, map the authored cases to concrete expectations from the golden questions and structured evals. Inspect missing city and missing stage separately. Check national and local hierarchy, `日照` versus `采光`, `图集` evidence, building area versus FAR, approved versus actual drawings, applicable fire pathways, and contractual versus statutory handover. Verify every official numeric claim. Where evidence is missing, make the lesson identify what the learner should obtain. [Golden questions](../mainland-architect-master/docs/golden-questions.md) · [Structured evals](../mainland-architect-master/evals/evals.json)
- [x] Rebuild with the default pilot profile, rerun the Python checks, and verify that every topic displays its coverage. Confirm that every `延伸阅读` opens a reviewed source and every `待编写` opens a relevant taught topic. Index only terms and sources used by published material and reviewed reading pointers.

**Phase 5 review record.** Built the [local preview](http://127.0.0.1:8765/) with the default pilot profile directed to `.preview/`. Publication validation accepted eight lessons, 16 practice items and a taught lesson from every project stage. Checked all 45 topic pages and their coverage links, 25 cited sources and 16 glossary terms. Completed all 16 practice items in Chromium, with eight scored responses and eight recall ratings. Eighteen HTML Python tests, nine JavaScript tests, ten dispatcher tests and the Chromium walkthrough passed. [Editorial review](content/REVIEW.md)

## Phase 6 · Verify and package the pilot

**Exit gate** The generated `public/` tree is ready for local use and static hosting. A fresh reader and a returning reader can complete the pilot’s journeys.

- [x] Complete the browser suite in `tests/journeys.cjs`. Walk both entry routes to the same lesson, then search, answer, inspect the source, reload and resume, and retry. Exercise the fresh, returning, and storage-blocked states. Check keyboard-only use at 375 CSS px, desktop at 1440 CSS px, and readability at 200% zoom. Check that visible focus, labelled controls and feedback text work without hover, dragging or colour cues.
- [x] Run `python build_site.py`, `python -m unittest discover -s tests`, and `node --test tests/search.test.mjs tests/progress.test.mjs`. Run the generated-link scan in the site tests against every emitted page and public data URL.
- [x] Serve `public/` using `python -m http.server 8765 --bind 127.0.0.1 --directory public`. Run `node tests/journeys.cjs` against the local site. For the second check, serve a temporary directory containing a copy of `public/` under `atlas/` and rerun with `ATLAS_BASE` set to that `/atlas/` URL. The `subpath-deep-links` journey directly opens a lesson, a filtered search, a source and a selected atlas node, then follows their links and checks assets.
- [x] Write `README.md` with build, local serve, browser-check and content-review instructions. Document that `public/` is the deployable tree and that saved revision belongs to its browser and site location. Record the actual release checks and results in the implementation handoff.

**Phase 6 review record.** The default pilot build produced 100 HTML pages in `public/`. The [local pilot](http://127.0.0.1:8765/) serves that tree at the existing review address. The link scan checked every packaged page and local data destination, including fragment targets. Nineteen HTML Python tests, nine JavaScript tests and ten dispatcher tests passed. Both Chromium walkthroughs passed, at the root and from a temporary copy mounted under `/atlas/`. The keyboard-only run verified visible focus, response text and citation focus return at 375 CSS pixels. The 200% emulation used a 720 CSS-pixel viewport at device scale two to verify reflow. The test browser added filtering scripts to some responses. A direct HTTP response matched the packaged file byte for byte, and the browser asset check verified same-origin requests stayed in the deployed path. [Build and verification instructions](README.md)

## Spec coverage

| Spec acceptance | Main phases |
|---|---|
| 45 topics, five stages and shared lesson routes | 1, 2, 5 |
| Eight lessons, 16 practice items, four accessible atlas views and reviewed sources | 3, 4, 5 |
| Search, feedback, citation return, resume and retry | 2, 3, 6 |
| Keyboard and phone use, unavailable storage and readable static pages | 2, 3, 4, 6 |
| Mainland teaching cases, changed-source checks and generated link verification | 1, 5, 6 |

Review each phase at its exit gate before advancing. Each phase can be a separate reviewable change during implementation.
