"""Read statutory relationships and regenerate their portable diagrams."""

import argparse
import base64
from datetime import date
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit


PACK = Path(__file__).resolve().parents[1] / "reference" / "statutory-sources"
SLUG = re.compile(r"[a-z][a-z0-9-]*")
NODE_ID = re.compile(r"[A-Za-z][A-Za-z0-9]*")
ARROWS = {"-->", "==>", "-.->", "---"}
MERMAID_ENTITIES = str.maketrans({
    '"': "&#34;", "&": "&#38;", "#": "&#35;", "(": "&#40;", ")": "&#41;",
    ":": "&#58;", "<": "&#60;", ">": "&#62;", "|": "&#124;",
})


def load_relationships() -> dict:
    spec = json.loads((PACK / "relationships.spec.json").read_text(encoding="utf-8"))
    if spec["version"] != 3:
        raise ValueError("Unsupported statutory relationships schema")
    date.fromisoformat(spec["reviewed_on"])
    for source in spec["sources"].values():
        url = urlsplit(source["url"])
        if url.scheme != "https" or not url.hostname:
            raise ValueError(f"Expected an HTTPS source for {source['title']}")
        if "effective_on" in source:
            date.fromisoformat(source["effective_on"])
    for relation in spec["relations"].values():
        if relation["arrow"] not in ARROWS:
            raise ValueError(f"Invalid Mermaid arrow for {relation['label']}")

    ids = [diagram["id"] for diagram in spec["diagrams"]]
    if len(ids) != len(set(ids)) or any(not SLUG.fullmatch(key) for key in ids):
        raise ValueError("Expected unique statutory diagram IDs")
    for diagram in spec["diagrams"]:
        data = diagram["data"]
        nodes = [node["id"] for node in data["nodes"]]
        if (diagram["kind"] != "flowchart" or data["direction"] not in {"TB", "LR"}
                or len(nodes) != len(set(nodes)) or any(not NODE_ID.fullmatch(key) for key in nodes)):
            raise ValueError(f"Invalid flowchart or node IDs in {diagram['id']}")
        for edge in data["edges"]:
            if (edge["from"] not in nodes or edge["to"] not in nodes
                    or edge["relation"] not in spec["relations"] or not edge["sources"]
                    or not set(edge["sources"]) <= spec["sources"].keys()):
                raise ValueError(f"Invalid relationship or citation in {diagram['id']}: {edge}")
    return spec


def edge_label(edge: dict, relations: dict) -> str:
    return f"{relations[edge['relation']]['label']} · {edge['label']}"


def mermaid(diagram: dict, relations: dict) -> str:
    data = diagram["data"]
    lines = [
        f"flowchart {data['direction']}",
        f"  accTitle: {diagram['title'].translate(MERMAID_ENTITIES)}",
        f"  accDescr: {diagram['accessibility'].translate(MERMAID_ENTITIES)}",
    ]
    for node in data["nodes"]:
        lines.append(f'  {node["id"]}["{node["label"].translate(MERMAID_ENTITIES)}"]')
    for edge in data["edges"]:
        label = edge_label(edge, relations).translate(MERMAID_ENTITIES)
        arrow = relations[edge["relation"]]["arrow"]
        lines.append(f'  {edge["from"]} {arrow}|{label}| {edge["to"]}')
    return "\n".join(lines) + "\n"


def source_hash(source: str) -> str:
    return sha256(source.encode("utf-8")).hexdigest()


def portable_comment(diagram: dict, relations: dict, source: str) -> str:
    """Keep the canonical payload understood by the existing Mermaid diagrams."""
    payload = {key: diagram[key] for key in ("id", "title", "description", "accessibility", "kind")}
    data = diagram["data"]
    payload.update(
        version=1, sourceSha256=source_hash(source), styles=[],
        data={
            "direction": data["direction"],
            "nodes": [{key: node[key] for key in ("id", "label")} for node in data["nodes"]],
            "edges": [
                {"from": edge["from"], "to": edge["to"], "label": edge_label(edge, relations),
                 "arrow": relations[edge["relation"]]["arrow"]}
                for edge in data["edges"]
            ],
        },
    )
    encoded = json.dumps(payload, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return "%% portable-canonical-v2:" + base64.urlsafe_b64encode(encoded.encode()).decode().rstrip("=")


def diagram_sources(diagram: dict) -> list[str]:
    return list(dict.fromkeys(key for edge in diagram["data"]["edges"] for key in edge["sources"]))


def markdown(spec: dict) -> str:
    relations = spec["relations"]
    legend = "、".join(item["label"] for item in relations.values())
    lines = [
        "<!-- Generated from relationships.spec.json via HTML/relationships.py. -->",
        "", f"# {spec['title']}", "", spec["description"], "",
        f"复核日期 {spec['reviewed_on']}。连线标签包括{legend}。", "",
    ]
    for diagram in spec["diagrams"]:
        source = mermaid(diagram, relations)
        lines.extend([
            f"## {diagram['title']}", "", diagram["description"], "",
            f"<!-- mermaid:id={diagram['id']} -->", "```mermaid", source.rstrip(),
            portable_comment(diagram, relations, source), "```", "",
        ])
        for note in diagram["notes"]:
            lines.extend([note, ""])
        for key in diagram_sources(diagram):
            item = spec["sources"][key]
            effective = f"（{item['effective_on']} 起施行）" if "effective_on" in item else ""
            lines.append(f"- [{item['title']}]({item['url']}){effective}")
        lines.append("")
    return "\n".join(lines)


def diagram_assets(spec: dict) -> dict[str, bytes]:
    assets = {}
    for diagram in spec["diagrams"]:
        name = diagram["id"] + ".svg"
        svg = (PACK / "diagrams" / name).read_bytes()
        digest = source_hash(mermaid(diagram, spec["relations"]))
        if f'data-source-sha256="{digest}"'.encode() not in svg:
            raise ValueError(f"Regenerate the statutory diagram {name} with HTML/relationships.py")
        assets[f"assets/relationships/{name}"] = svg
    return assets


def regenerate(tools: Path, chrome: Path) -> None:
    spec = load_relationships()
    with TemporaryDirectory(prefix="statutory-diagrams-") as directory:
        work = Path(directory)
        inputs = {diagram["id"]: mermaid(diagram, spec["relations"]) for diagram in spec["diagrams"]}
        for key, source in inputs.items():
            (work / f"{key}.mmd").write_text(source, encoding="utf-8", newline="\n")
        renderer = Path(__file__).with_name("render_relationships.cjs")
        subprocess.run(["node", str(renderer), str(tools), str(chrome), str(work)], check=True)

        diagrams = {}
        for key, source in inputs.items():
            name = f"{key}.svg"
            svg = (work / name).read_text(encoding="utf-8")
            if not svg.startswith("<svg "):
                raise ValueError(f"Mermaid produced no SVG for {key}")
            diagrams[name] = svg.replace(
                "<svg ", f'<svg data-source-sha256="{source_hash(source)}" ', 1,
            )

    assets = PACK / "diagrams"
    assets.mkdir(exist_ok=True)
    for name, svg in diagrams.items():
        (assets / name).write_text(svg + "\n", encoding="utf-8", newline="\n")
    (PACK / "RELATIONSHIPS.md").write_text(markdown(spec), encoding="utf-8", newline="\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--tools", type=Path, default=Path(__file__).parent / ".preview/statutory-tools",
                        help="directory containing the pinned Mermaid and Playwright packages")
    parser.add_argument("--chrome", type=Path, required=True, help="Chrome or Chromium executable")
    args = parser.parse_args()
    regenerate(args.tools.resolve(), args.chrome.resolve())
