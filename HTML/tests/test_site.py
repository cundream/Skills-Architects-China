from html import escape
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import tempfile
import unittest
from urllib.parse import unquote, urlsplit
from xml.etree import ElementTree

from build_site import build_site
from catalogue import CatalogueError
from relationships import PACK, edge_label, load_relationships, markdown


class PageLinks(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.urls = []
        self.ids = set()
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if (name in {"href", "src"} or tag == "form" and name == "action") and value:
                self.urls.append(value)
            if name == "id" and value:
                self.ids.add(value)


class SiteTests(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.output = Path(temporary.name) / "atlas"
        build_site(self.output, profile="pilot")

    def destination(self, origin, url):
        relative = unquote(urlsplit(url).path)
        if not relative:
            return origin
        path = (origin.parent / relative).resolve()
        return path / "index.html" if path.is_dir() else path

    def test_both_routes_use_canonical_lesson(self):
        lesson = self.output / "lessons/building-area-and-far/index.html"
        for route in ("topics/codes-and-performance/cn-building-codes", "stages/scheme"):
            with self.subTest(route=route):
                page = self.output / route / "index.html"
                local = [self.destination(page, url) for url in PageLinks(page).urls
                         if "building-area-and-far" in url]
                self.assertIn(lesson, local)
        self.assertIn("建筑面积与计容面积", lesson.read_text(encoding="utf-8"))

    def test_static_citation_links_resolve(self):
        source = self.output / "reference/sources/gb50353-digest/index.html"
        lesson = self.output / "lessons/building-area-and-far/index.html"
        self.assertIn(source, [self.destination(lesson, url) for url in PageLinks(lesson).urls
                               if "gb50353-digest" in url])
        self.assertIn("Critical Topics", source.read_text(encoding="utf-8"))
        self.assertIn(lesson, [self.destination(source, url) for url in PageLinks(source).urls
                               if "building-area-and-far" in url])

    def test_generated_links_and_public_data_destinations(self):
        output = Path(os.environ.get("ATLAS_CHECK_OUTPUT", self.output)).resolve()
        pages = {path: PageLinks(path) for path in output.rglob("*.html")}
        home = output / "index.html"
        self.assertIn(home, pages)

        def check(origin, url):
            parsed = urlsplit(url)
            if parsed.scheme or parsed.netloc:
                return
            self.assertFalse(parsed.path.startswith("/"), (origin, url))
            target = self.destination(origin, url)
            self.assertTrue(target.is_relative_to(output) and target.is_file(), (origin, url))
            if parsed.fragment and target in pages:
                self.assertIn(unquote(parsed.fragment), pages[target].ids, (origin, url))

        for page, links in pages.items():
            for url in links.urls:
                check(page, url)

        index = json.loads((output / "reference/search-index.json").read_text(encoding="utf-8"))
        study = json.loads((output / "practice/revision-data.json").read_text(encoding="utf-8"))
        sources = json.loads((output / "reference/sources.json").read_text(encoding="utf-8"))
        public_urls = [item["url"] for item in index + study["lessons"]]
        public_urls.extend(citation["url"] for item in study["questions"] for citation in item["citations"])
        public_urls.extend(f"reference/sources/{source['id']}/" for source in sources)
        for url in public_urls:
            check(home, url)

    def test_public_build_excludes_editorial_inputs(self):
        sources = json.loads((self.output / "reference/sources.json").read_text(encoding="utf-8"))
        self.assertTrue(sources)
        for source in sources:
            self.assertTrue({"path", "sha256", "visibility", "editorial_notes"}.isdisjoint(source))
        for page in self.output.rglob("*.html"):
            self.assertNotIn("mainland-architect-master/", page.read_text(encoding="utf-8"))
        self.assertFalse((self.output / "content").exists())

    def test_failed_validation_preserves_preview(self):
        home = self.output / "index.html"
        original = home.read_bytes()
        with self.assertRaises(CatalogueError):
            build_site(self.output, profile="invalid")
        self.assertEqual(home.read_bytes(), original)

    def test_search_destinations_resolve(self):
        index = self.output / "reference/search-index.json"
        records = json.loads(index.read_text(encoding="utf-8"))
        self.assertEqual({item["kind"] for item in records}, {"lesson", "topic", "term", "source"})
        for item in records:
            target = self.destination(self.output / "index.html", item["url"])
            self.assertTrue(target.is_relative_to(self.output) and target.is_file(), item["url"])

    def test_practice_publishes_both_kinds_and_local_citations(self):
        data = json.loads((self.output / "practice/revision-data.json").read_text(encoding="utf-8"))
        self.assertGreaterEqual(len(data["lessons"]), 34)
        for lesson in data["lessons"]:
            self.assertTrue(self.destination(self.output / "index.html", lesson["url"]).is_file(), lesson["url"])
        self.assertCountEqual([(item["lesson_id"], item["kind"]) for item in data["questions"]],
                              [(lesson["id"], kind) for lesson in data["lessons"] for kind in ("recall", "scenario")])
        for item in data["questions"]:
            self.assertTrue(item["citations"])
            for citation in item["citations"]:
                self.assertTrue(self.destination(self.output / "index.html", citation["url"]).is_file())

    def test_each_project_stage_opens_a_taught_lesson(self):
        for stage in ("scheme", "preliminary", "drawings", "construction", "completion"):
            page = self.output / f"stages/{stage}/index.html"
            with self.subTest(stage=stage):
                courses = [self.destination(page, url) for url in PageLinks(page).urls if "/lessons/" in url]
                self.assertTrue(courses)
                self.assertTrue(all(lesson.is_file() for lesson in courses))

    def test_atlas_views_publish_a_static_equivalent_and_source(self):
        views = {
            "planning-indicators": ("footprint", "spatial-planning"),
            "reading-standards": ("detail-atlas", "atlas-index"),
            "project-lifecycle": ("construction-permit", "approval-scheduling"),
            "completion-and-handover": ("opening-check", "fire-law"),
        }
        index = self.output / "explore/index.html"
        for view, (node, source) in views.items():
            with self.subTest(view=view):
                page = self.output / f"explore/{view}/index.html"
                self.assertIn(page, [self.destination(index, url) for url in PageLinks(index).urls])
                html = page.read_text(encoding="utf-8")
                self.assertIn(f'id="{node}" data-atlas-detail', html)
                self.assertIn(f'href="#{node}" data-atlas-select', html)
                self.assertIn(f'data-atlas-visual="{node}"', html)
                self.assertIn(self.output / f"reference/sources/{source}/index.html",
                              [self.destination(page, url) for url in PageLinks(page).urls])

    def test_atlas_presets_publish_input_areas_and_all_six_ratios(self):
        page = self.output / "explore/planning-indicators/index.html"
        html = page.read_text(encoding="utf-8")
        for value in ("2,000", "2,400", "3,500", "1.20", "1.75", "30%", "35%", "m²"):
            self.assertIn(value, html)

    def test_statutory_relationships_publish_six_linked_diagrams_and_evidence(self):
        page = self.output / "reference/relationships/index.html"
        links = PageLinks(page)
        diagrams = {"planning-read-order", "city-instruments", "residential-repeals",
                    "fire-floor", "specialist-floors", "non-planning-instruments"}
        for identifier in diagrams:
            self.assertIn(identifier, links.ids)
            self.assertIn(f"#{identifier}", links.urls)
            self.assertTrue(any(url.endswith(f"/{identifier}.svg") for url in links.urls))
        html = page.read_text(encoding="utf-8")
        for text in ("成府函〔2024〕41号原则同意", "2027年1月1日", "GB/T 50011-2010",
                     "GB/T 50010-2010", "杭州市区城镇建设用地范围", "条文废止",
                     "2024年6月15日起执行", "2025年10月10日起施行", "成府函〔2025〕88号"):
            self.assertIn(text, html)
        self.assertTrue(any("mohurd.gov.cn" in url for url in links.urls))
        self.assertNotIn("成府函〔2024〕41号（待核实）", html)
        self.assertIn("https://cszl.swupl.edu.cn/docs/2025-04/5b368e84ea994f05adad2c3b83465362.pdf#page=2",
                      links.urls)
        self.assertTrue(any("mpnr.chengdu.gov.cn" in url and url.endswith(".pdf") for url in links.urls))
        for route, fragment in (("reference", ""), ("explore/reading-standards", ""),
                                ("lessons/sunlight-and-daylight", "residential-repeals"),
                                ("lessons/building-area-and-far", "planning-read-order")):
            origin = self.output / route / "index.html"
            self.assertTrue(any(self.destination(origin, url) == page
                                and urlsplit(url).fragment == fragment
                                for url in PageLinks(origin).urls), (route, fragment))

    def test_statutory_svgs_and_mermaid_match_the_reviewed_relationships(self):
        spec = load_relationships()
        self.assertEqual((PACK / "RELATIONSHIPS.md").read_text(encoding="utf-8"), markdown(spec))
        html = (self.output / "reference/relationships/index.html").read_text(encoding="utf-8")
        for diagram in spec["diagrams"]:
            identifier = diagram["id"]
            with self.subTest(diagram=identifier):
                asset = self.output / "assets/relationships" / f"{identifier}.svg"
                svg = ElementTree.parse(asset).getroot()
                text = ["".join(item.itertext()) for item in svg.findall(".//{*}text")]
                labels = [node["label"] for node in diagram["data"]["nodes"]]
                labels += [edge_label(edge, spec["relations"]) for edge in diagram["data"]["edges"]]
                self.assertCountEqual(["".join(item.split()) for item in text],
                                      ["".join(label.split()) for label in labels])
                self.assertEqual(svg.find("{*}title").text, diagram["title"])
                self.assertEqual(svg.find("{*}desc").text, diagram["accessibility"])
                for label in labels:
                    self.assertIn(escape(label), html)

    def test_rebuild_removes_only_stale_generated_files(self):
        stale = self.output / "old.html"
        own = self.output / "review-notes.txt"
        stale.write_text("obsolete", encoding="utf-8")
        own.write_text("notes", encoding="utf-8")
        manifest = self.output / ".atlas-output.json"
        generated = json.loads(manifest.read_text(encoding="utf-8"))
        manifest.write_text(json.dumps([*generated, stale.name]), encoding="utf-8")

        build_site(self.output, profile="preview")

        self.assertFalse(stale.exists())
        self.assertEqual(own.read_text(encoding="utf-8"), "notes")


if __name__ == "__main__":
    unittest.main()
