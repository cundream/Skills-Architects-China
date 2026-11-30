# 建筑实务图册 · Mainland China Architecture Revision Atlas

The atlas is a Simplified Chinese study site built from the Mainland architect skill. It includes 45 topics, five project stages, 34 lessons, 68 practice items and four interactive atlas views. It includes the eight starter lessons and lessons for all 26 topics previously marked **待编写**. The 12 **延伸阅读** topics retain their reviewed reading pointers. Readers can reach the same lessons through **按主题** or **按项目阶段**.

## Build and serve

From `HTML/`, run the following with a working Python 3 interpreter. The generator uses the standard library. The pilot was verified with Python 3.12.14.

```powershell
python -B build_site.py
python -B -m http.server 8765 --bind 127.0.0.1 --directory public
```

Open the [local pilot](http://127.0.0.1:8765/). To host it, publish the contents of `public/` and preserve their relative paths. The bundle works at the root of a static site or in a subdirectory such as `/atlas/`. Serve over HTTP or HTTPS so search and practice can load their data.

Bookmarks, study marks and sessions belong to the current browser profile and the site address, including its path. Reopen the same address to continue. When browser storage is unavailable, readers can finish the current exercise in memory.

## Run the checks

```powershell
$env:ATLAS_CHECK_OUTPUT = (Resolve-Path public).Path
python -B -m unittest discover -s tests
node --test tests/search.test.mjs tests/progress.test.mjs
```

With the site running, use Playwright and Chromium for the browser walkthrough. The default URL is the local pilot above. Set `ATLAS_BASE` to a different served URL, including its trailing slash, when testing another location.

```powershell
node tests/journeys.cjs
```

Set `PLAYWRIGHT_MODULE` if Playwright is installed outside the project. Set `CHROME_BINARY` to use an installed Chrome or Chromium executable. The browser tests cover reading, practice, storage fallback, keyboard navigation at 375 CSS pixels, a 200% reflow emulation, and direct links to nested pages and their assets.

For a local subdirectory check, copy the contents of `public/` into an `atlas/` folder inside a temporary directory. Serve the temporary directory over localhost on a spare port and set `ATLAS_BASE` to its `/atlas/` URL before rerunning the walkthrough.

## Review and update the content

1. Edit the authored records in `content/`. Keep lesson and question IDs stable, and increment a question’s revision when its answer changes.
2. Check the lesson, feedback and source locators against the Mainland skill and applicable publications. If a source fingerprint changes, the build identifies the dependent records. Re-review them before updating the fingerprint and review date. The comparison normalizes line endings for text sources.
3. Rebuild and rerun the checks. The `pilot` build profile requires the eight starter lessons, a taught lesson from each stage, and one scored scenario and one recall card per lesson.

The [specification](SPEC.md), [pilot plan](PILOT-PLAN.md), and [editorial review](content/REVIEW.md) document the intended journeys, verification results, and source checks.

## Update the statutory relationship diagrams

Edit [relationships.spec.json](../reference/statutory-sources/relationships.spec.json) and review each changed relationship against its official source. The existing Mermaid Markdown and the SVGs are generated from this file. A normal site build uses the saved SVGs and checks their source hashes.

To regenerate the diagrams from `HTML/`, install the pinned renderer in the ignored preview directory and use an installed Chrome or Chromium executable. Update the Chrome path if needed.

```powershell
npm.cmd install --prefix .preview/statutory-tools --no-save mermaid@11.17.2 playwright@1.56.1
python -B relationships.py --chrome 'C:/Program Files/Google/Chrome/Application/chrome.exe'
python -B build_site.py
```
