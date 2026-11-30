"""Load and validate the Mainland revision atlas's authored content."""

from collections import Counter, defaultdict
from datetime import date
from hashlib import sha256
import json
from pathlib import Path
import re
from urllib.parse import urlsplit


STAGES = ("scheme", "preliminary", "drawings", "construction", "completion")
PILOT_STARTER_LESSONS = {
    "building-area-and-far", "fire-acceptance-and-handover", "red-lines-and-indicators",
    "which-standard-first", "sunlight-and-daylight", "preliminary-design-decisions",
    "drawings-review-and-permit", "tracking-site-changes",
}
SLUG = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
PRIMARY_SOURCE_TYPES = {"official-standard", "official-regulation", "official-guidance"}
SOURCE_TYPES = PRIMARY_SOURCE_TYPES | {"skill", "digest", "atlas", "template"}
PUBLIC_SOURCE_FIELDS = (
    "id", "title", "issuer", "type", "edition", "jurisdiction", "locator", "scope",
    "reviewed_on", "checked_on", "applicability_notes", "official_url", "aliases",
)


class CatalogueError(ValueError):
    """Authored content needs correction or re-review before it can be used."""


def source_fingerprint(path: Path) -> str:
    data = path.read_bytes()
    if path.suffix.lower() in {".md", ".json", ".txt"}:
        data = data.replace(b"\r\n", b"\n")
    return sha256(data).hexdigest()


def read_json(content_dir, filename, expected_type, *, optional=False):
    path = content_dir / filename
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError as error:
        if optional:
            return []
        raise CatalogueError(f"missing content file {filename}") from error
    except (OSError, ValueError) as error:
        raise CatalogueError(f"cannot read {filename}: {error}") from error
    if not isinstance(data, expected_type):
        raise CatalogueError(f"{filename} must contain a {expected_type.__name__}")
    return data


def index_records(records, kind):
    if not isinstance(records, list):
        raise CatalogueError(f"{kind} records must be a list")
    index = {}
    for record in records:
        identifier = record.get("id") if isinstance(record, dict) else None
        if not isinstance(identifier, str) or not SLUG.fullmatch(identifier):
            raise CatalogueError(f"invalid {kind} ID: {identifier!r}")
        if identifier in index:
            raise CatalogueError(f"duplicate {kind} ID: {identifier}")
        index[identifier] = record
    return index


def require_text(record, keys, owner):
    for key in keys:
        value = record.get(key)
        if not isinstance(value, str) or not value.strip():
            raise CatalogueError(f"{owner} requires {key}")


def require_date(record, key, owner):
    require_text(record, (key,), owner)
    try:
        parsed = date.fromisoformat(record[key])
    except ValueError as error:
        raise CatalogueError(f"{owner} has invalid {key}: {record[key]}") from error
    if parsed.isoformat() != record[key]:
        raise CatalogueError(f"{owner} has invalid {key}: {record[key]}")


def require_link(identifier, target, owner, kind):
    if not isinstance(identifier, str) or identifier not in target:
        raise CatalogueError(f"{owner} links to unknown {kind}: {identifier!r}")


def require_links(identifiers, target, owner, kind, *, nonempty=False):
    if not isinstance(identifiers, list) or (nonempty and not identifiers):
        raise CatalogueError(f"{owner} needs a {'nonempty ' if nonempty else ''}list of {kind} IDs")
    for identifier in identifiers:
        require_link(identifier, target, owner, kind)
    if len(set(identifiers)) != len(identifiers):
        raise CatalogueError(f"{owner} repeats a {kind} ID")


def validate_sources(sources, repo_root):
    for identifier, source in sources.items():
        owner = f"source:{identifier}"
        require_text(source, (
            "title", "issuer", "type", "edition", "jurisdiction", "locator", "scope",
            "applicability_notes", "path", "sha256",
        ), owner)
        if source["type"] not in SOURCE_TYPES:
            raise CatalogueError(f"{owner} has unknown type: {source['type']}")
        require_date(source, "reviewed_on", owner)
        if source.get("visibility") not in ("public", "internal"):
            raise CatalogueError(f"{owner} requires public or internal visibility")
        if not re.fullmatch(r"[a-f0-9]{64}", source["sha256"]):
            raise CatalogueError(f"{owner} requires a reviewed SHA-256 fingerprint")
        path = Path(source["path"])
        if path.anchor or not (repo_root / path).resolve().is_relative_to(repo_root):
            raise CatalogueError(f"{owner} path must stay within the repository")
        if source["type"] in PRIMARY_SOURCE_TYPES or "official_url" in source:
            require_text(source, ("official_url",), owner)
            try:
                url = urlsplit(source["official_url"])
            except ValueError as error:
                raise CatalogueError(f"{owner} has an invalid official URL") from error
            if url.scheme != "https" or not url.hostname or url.username is not None:
                raise CatalogueError(f"{owner} requires a public HTTPS source URL")
            require_date(source, "checked_on", owner)


def record_citations(record, owner, sources, dependents):
    citations = record.get("citations")
    if not isinstance(citations, list) or not citations:
        raise CatalogueError(f"{owner} requires at least one citation")
    cited = set()
    for citation in citations:
        if not isinstance(citation, dict):
            raise CatalogueError(f"{owner} has an invalid citation")
        require_text(citation, ("source_id", "locator"), owner)
        identifier = citation["source_id"]
        require_link(identifier, sources, owner, "source")
        if sources[identifier]["visibility"] != "public":
            raise CatalogueError(f"{owner} cites internal source {identifier}")
        cited.add(identifier)
        dependents[identifier].add(owner)

    claims = record.get("numeric_claims", [])
    if not isinstance(claims, list):
        raise CatalogueError(f"{owner} numeric claims must be a list")
    for claim in claims:
        label = f"{owner} numeric claim"
        if not isinstance(claim, dict):
            raise CatalogueError(f"{label} must be a record")
        require_text(claim, ("standard", "edition", "clause", "source_id"), label)
        require_date(claim, "checked_on", label)
        identifier = claim["source_id"]
        require_link(identifier, cited, label, "cited source")
        source = sources[identifier]
        if source["type"] not in PRIMARY_SOURCE_TYPES:
            raise CatalogueError(f"{label} requires an official source: {identifier}")
        if claim["edition"] != source["edition"] or claim["checked_on"] != source["checked_on"]:
            raise CatalogueError(f"{label} edition and check date must match {identifier}")


def validate_freshness(sources, dependents, repo_root):
    issues = []
    for identifier, source in sources.items():
        if source["visibility"] != "public":
            continue
        try:
            current = source_fingerprint(repo_root / source["path"])
        except OSError:
            current = None
        if current != source["sha256"]:
            affected = ", ".join(sorted(dependents[identifier])) or "reference record"
            issues.append(f"{identifier}: re-review {affected}")
    if issues:
        raise CatalogueError("changed or unavailable sources:\n" + "\n".join(issues))


def validate_atlas(view, topics, stages, lessons, sources, dependents):
    owner = f"atlas:{view['id']}"
    require_text(view, ("title", "summary", "note"), owner)
    nodes = index_records(view.get("nodes"), f"{owner} node")
    if not nodes:
        raise CatalogueError(f"{owner} requires nodes")
    for identifier, node in nodes.items():
        item = f"{owner}/{identifier}"
        require_text(node, ("title", "summary"), item)
        require_link(node.get("topic_id"), topics, item, "topic")
        if "stage_id" in node:
            require_link(node["stage_id"], stages, item, "stage")
        if "lesson_id" in node:
            require_link(node["lesson_id"], lessons, item, "lesson")
        record_citations(node, item, sources, dependents)

    if "presets" in view:
        presets = index_records(view["presets"], f"{owner} preset")
        site_area = view.get("site_area")
        if type(site_area) is not int or site_area <= 0 or len(presets) != 2:
            raise CatalogueError(f"{owner} needs a positive site area and two presets")
        for identifier, preset in presets.items():
            item = f"{owner} preset:{identifier}"
            require_text(preset, ("title",), item)
            for key in ("footprint", "counted_area", "green_area"):
                area = preset.get(key)
                if type(area) is not int or area < 0 or (key != "counted_area" and area > site_area):
                    raise CatalogueError(f"{item} has invalid {key}")
        return

    groups = view.get("groups")
    if not isinstance(groups, list) or not groups:
        raise CatalogueError(f"{owner} requires visual groups")
    covered = []
    for group in groups:
        require_text(group, ("title",), owner)
        require_links(group.get("node_ids"), nodes, owner, "node", nonempty=True)
        covered.extend(group["node_ids"])
    if Counter(covered) != Counter(nodes.keys()):
        raise CatalogueError(f"{owner} visual groups must show each node once")


def load_catalogue(content_dir: Path, repo_root: Path, *, profile: str) -> dict:
    if profile not in ("preview", "pilot"):
        raise CatalogueError(f"unknown catalogue profile: {profile}")
    repo_root = repo_root.resolve()
    catalogue = read_json(content_dir, "catalogue.json", dict)
    references = read_json(content_dir, "references.json", dict)
    groups = index_records(catalogue.get("groups"), "group")
    topics = index_records(catalogue.get("topics"), "topic")
    stages = index_records(catalogue.get("stages"), "stage")
    lessons = index_records(read_json(content_dir, "lessons.json", list), "lesson")
    questions = index_records(read_json(content_dir, "questions.json", list, optional=True), "question")
    atlas = index_records(read_json(content_dir, "atlas.json", list, optional=True), "atlas view")
    sources = index_records(references.get("sources"), "source")
    terms = index_records(references.get("terms"), "term")

    skill_dir = repo_root / "mainland-architect-master" / "subskills"
    canonical = {path.name for path in skill_dir.glob("cn-*")
                 if path.is_dir() and (path / f"{path.name}.md").is_file()}
    if len(canonical) != 45 or topics.keys() != canonical:
        missing = ", ".join(sorted(canonical - topics.keys())) or "none"
        unknown = ", ".join(sorted(topics.keys() - canonical)) or "none"
        raise CatalogueError(f"expected 45 canonical topics; missing {missing}; unexpected {unknown}")
    if len(groups) != 6 or tuple(stages) != STAGES:
        raise CatalogueError("expected six groups and the five project stages in project order")

    validate_sources(sources, repo_root)
    dependents = defaultdict(set)
    for identifier, group in groups.items():
        require_text(group, ("title",), f"group:{identifier}")
    for identifier, stage in stages.items():
        owner = f"stage:{identifier}"
        require_text(stage, ("title", "overview", "next_step"), owner)
        require_links(stage.get("topic_ids"), topics, owner, "topic", nonempty=True)
        record_citations(stage, owner, sources, dependents)
    for identifier, term in terms.items():
        owner = f"term:{identifier}"
        require_text(term, ("title", "definition"), owner)
        record_citations(term, owner, sources, dependents)

    taught_topics = set()
    taught_stages = set()
    for identifier, lesson in lessons.items():
        owner = f"lesson:{identifier}"
        require_text(lesson, ("title", "objective", "misconception", "explanation"), owner)
        require_date(lesson, "reviewed_on", owner)
        require_link(lesson.get("primary_topic_id"), topics, owner, "topic")
        require_links(lesson.get("related_topic_ids", []), topics, owner, "related topic")
        require_links(lesson.get("stage_ids"), stages, owner, "stage", nonempty=True)
        record_citations(lesson, owner, sources, dependents)
        taught_topics.add(lesson["primary_topic_id"])
        taught_stages.update(lesson["stage_ids"])

    used_groups = set()
    for identifier, topic in topics.items():
        owner = f"topic:{identifier}"
        require_text(topic, ("title", "overview", "question"), owner)
        require_link(topic.get("group_id"), groups, owner, "group")
        require_links(topic.get("related_topic_ids", []), topics, owner, "related topic")
        used_groups.add(topic["group_id"])
        if identifier in taught_topics:
            topic["coverage"] = "lesson"
        elif "citations" in topic:
            topic["coverage"] = "reading"
        else:
            topic["coverage"] = "planned"
            require_link(topic.get("related_taught_topic_id"), taught_topics, owner, "taught topic")
        if "citations" in topic:
            record_citations(topic, owner, sources, dependents)
    if used_groups != groups.keys():
        raise CatalogueError("each topic group must contain a canonical topic")

    for identifier, question in questions.items():
        owner = f"question:{identifier}"
        require_link(question.get("lesson_id"), lessons, owner, "lesson")
        if question.get("kind") not in ("recall", "scenario"):
            raise CatalogueError(f"{owner} requires a recall or scenario kind")
        revision = question.get("revision")
        if type(revision) is not int or revision < 1:
            raise CatalogueError(f"{owner} requires a positive integer revision")
        require_text(question, ("prompt", "feedback"), owner)
        require_date(question, "reviewed_on", owner)
        if question["kind"] == "scenario":
            choices = index_records(question.get("choices"), f"{owner} choice")
            if len(choices) < 2:
                raise CatalogueError(f"{owner} needs at least two choices")
            for choice in choices.values():
                require_text(choice, ("label", "reason"), f"{owner} choice:{choice['id']}")
            require_link(question.get("correct_choice_id"), choices, owner, "correct choice")
        record_citations(question, owner, sources, dependents)
    for view in atlas.values():
        validate_atlas(view, topics, stages, lessons, sources, dependents)

    validate_freshness(sources, dependents, repo_root)
    if profile == "pilot":
        practice = Counter((item["lesson_id"], item["kind"]) for item in questions.values())
        expected = Counter((lesson_id, kind) for lesson_id in lessons for kind in ("recall", "scenario"))
        gaps = []
        missing_starters = PILOT_STARTER_LESSONS - lessons.keys()
        if missing_starters:
            gaps.append(f"8 starter lessons (missing {', '.join(sorted(missing_starters))})")
        if practice != expected:
            missing = ", ".join(f"{lesson}/{kind}" for lesson, kind in (expected - practice))
            extra = ", ".join(f"{lesson}/{kind}" for lesson, kind in (practice - expected))
            gaps.append(f"{2 * len(lessons)} practice items (found {len(questions)}; missing {missing or 'none'}; extra {extra or 'none'})")
        if len(atlas) != 4:
            gaps.append(f"4 atlas views (found {len(atlas)})")
        if taught_stages != stages.keys():
            gaps.append("taught routes for " + ", ".join(stage for stage in STAGES if stage not in taught_stages))
        if gaps:
            raise CatalogueError("pilot requires " + " | ".join(gaps))

    return {
        "groups": list(groups.values()), "topics": list(topics.values()), "stages": list(stages.values()),
        "lessons": list(lessons.values()), "questions": list(questions.values()), "atlas": list(atlas.values()),
        "terms": list(terms.values()),
        "public_sources": [
            {key: source[key] for key in PUBLIC_SOURCE_FIELDS if key in source}
            for source in sources.values() if source["visibility"] == "public"
        ],
        "source_dependents": {key: sorted(owners) for key, owners in dependents.items()},
    }
