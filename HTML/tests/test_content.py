import json
from pathlib import Path
import shutil
import tempfile
import unittest

from catalogue import CatalogueError, load_catalogue


HTML_ROOT = Path(__file__).resolve().parents[1]
REPO_ROOT = HTML_ROOT.parent
CONTENT = HTML_ROOT / "content"


class CatalogueTests(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        self.content = self.root / "content"
        shutil.copytree(CONTENT, self.content)

    def read(self, name):
        return json.loads((self.content / name).read_text(encoding="utf-8"))

    def write(self, name, data):
        (self.content / name).write_text(json.dumps(data), encoding="utf-8")

    def load(self, profile="preview", repo_root=REPO_ROOT):
        return load_catalogue(self.content, repo_root, profile=profile)

    def test_pilot_counts_and_stage_coverage(self):
        try:
            result = self.load(profile="pilot")
        except CatalogueError as error:
            self.fail(str(error))
        self.assertEqual(len(result["lessons"]), 8)
        self.assertEqual(len(result["questions"]), 16)
        for lesson in result["lessons"]:
            with self.subTest(lesson=lesson["id"]):
                self.assertCountEqual(
                    [item["kind"] for item in result["questions"] if item["lesson_id"] == lesson["id"]],
                    ["recall", "scenario"],
                )
                self.assertTrue(lesson["example"]["rows"])
                self.assertTrue(lesson["case_context"]["fictional"])
        self.assertEqual({stage for lesson in result["lessons"] for stage in lesson["stage_ids"]}, {
            "scheme", "preliminary", "drawings", "construction", "completion",
        })

    def test_catalogue_covers_canonical_topics_once(self):
        result = self.load()
        self.assertEqual(len(result["groups"]), 6)
        self.assertEqual(len(result["topics"]), 45)
        self.assertEqual([stage["id"] for stage in result["stages"]], [
            "scheme", "preliminary", "drawings", "construction", "completion",
        ])
        catalogue = self.read("catalogue.json")
        original = catalogue["topics"][:]
        with self.subTest("duplicate canonical topic"):
            catalogue["topics"].append(original[0])
            self.write("catalogue.json", catalogue)
            with self.assertRaisesRegex(CatalogueError, "duplicate topic.*" + original[0]["id"]):
                self.load()
        with self.subTest("legacy alias in place of canonical topic"):
            catalogue["topics"] = original[:]
            index = next(i for i, topic in enumerate(original) if topic["id"] == "cn-fire-acceptance-closeout")
            catalogue["topics"][index] = dict(original[index], id="cn-fsd-licensing-compliance")
            self.write("catalogue.json", catalogue)
            with self.assertRaisesRegex(CatalogueError, "canonical topics.*cn-fire-acceptance-closeout"):
                self.load()

    def test_rejects_unknown_links(self):
        lessons = self.read("lessons.json")
        lessons[0]["stage_ids"].append("unknown-stage")
        self.write("lessons.json", lessons)
        with self.assertRaisesRegex(CatalogueError, "building-area-and-far.*unknown-stage"):
            self.load()

    def test_requires_citation_for_official_numeric_claim(self):
        lessons = self.read("lessons.json")
        lessons[0]["numeric_claims"] = [{"standard": "GB 55031", "edition": "2022"}]
        self.write("lessons.json", lessons)
        with self.assertRaisesRegex(CatalogueError, "building-area-and-far.*numeric claim.*clause"):
            self.load()

    def test_reports_all_changed_source_dependents(self):
        repo_copy = self.root / "repo"
        (repo_copy / "mainland-architect-master").mkdir(parents=True)
        shutil.copytree(REPO_ROOT / "mainland-architect-master/subskills",
                        repo_copy / "mainland-architect-master/subskills")
        sources = self.read("references.json")["sources"]
        for source in sources:
            target = repo_copy / source["path"]
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(REPO_ROOT / source["path"], target)

        lessons = self.read("lessons.json")
        citation = lessons[0]["citations"][0]
        self.write("questions.json", [{
            "id": "area-recall", "revision": 1, "lesson_id": lessons[0]["id"],
            "kind": "recall", "prompt": "先查什么？", "feedback": "先查计算口径。",
            "citations": [citation], "reviewed_on": lessons[0]["reviewed_on"],
        }])
        self.write("atlas.json", [{
            "id": "planning-indicators", "title": "地块", "summary": "看懂面积", "note": "教学示例",
            "groups": [{"title": "平面", "node_ids": ["area"]}], "nodes": [{
                "id": "area", "title": "面积", "summary": "核对计算口径",
                "topic_id": lessons[0]["primary_topic_id"], "citations": [citation],
            }],
        }])
        self.load(repo_root=repo_copy)

        changed = next(source for source in sources if source["id"] == citation["source_id"])
        with (repo_copy / changed["path"]).open("a", encoding="utf-8") as source:
            source.write("\nChanged source for tests.\n")
        with self.assertRaises(CatalogueError) as raised:
            self.load(repo_root=repo_copy)
        for name in (changed["id"], "lesson:building-area-and-far", "question:area-recall",
                     "atlas:planning-indicators/area"):
            self.assertIn(name, str(raised.exception))

    def test_preview_accepts_reviewed_lessons_without_practice(self):
        self.write("questions.json", [])
        result = self.load()
        self.assertFalse(result["questions"])
        self.assertTrue({
            "building-area-and-far", "fire-acceptance-and-handover",
        }.issubset({lesson["id"] for lesson in result["lessons"]}))

    def test_pilot_rejects_incomplete_release(self):
        lessons = self.read("lessons.json")
        lessons = [lesson for lesson in lessons if lesson["id"] != "which-standard-first"]
        next(lesson for lesson in lessons if lesson["id"] == "preliminary-design-decisions")["stage_ids"] = ["scheme"]
        self.write("lessons.json", lessons)
        self.write("questions.json", [])
        self.write("atlas.json", [])
        with self.assertRaisesRegex(CatalogueError, "pilot.*8 lessons.*16 practice items.*4 atlas views.*preliminary"):
            self.load(profile="pilot")

    def test_public_sources_exclude_editorial_inputs(self):
        repository_data = self.read("references.json")
        internal = dict(repository_data["sources"][0], id="internal-review-copy", visibility="internal")
        repository_data["sources"].append(internal)
        self.write("references.json", repository_data)
        sources = self.load()["public_sources"]
        self.assertTrue(sources)
        self.assertNotIn(internal["id"], {source["id"] for source in sources})
        for source in sources:
            self.assertTrue({"id", "title", "type", "locator", "reviewed_on"} <= set(source))
            self.assertTrue({"path", "sha256", "visibility", "editorial_notes"}.isdisjoint(source))


if __name__ == "__main__":
    unittest.main()
