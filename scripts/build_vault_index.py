#!/usr/bin/env python3
"""Build <vault-dir>/vault-index.json: everything a live vault viewer needs
EXCEPT note content (tree listing, graph edges, backlinks, tags, per-
community graph-view coloring). Note content is fetched live per-file from
GitHub when a note is opened, so this index stays small and gets committed
to the repo like any other derived artifact.

Joins vault .md files back to the graphify graph.json via the
(source_file, location) key each note's frontmatter carries.

Usage:
    python3 scripts/build_vault_index.py \\
        --vault-dir graphify-out/obsidian \\
        --graph graphify-out/graph.json \\
        --out graphify-out/obsidian/vault-index.json
"""
import argparse
import colorsys
import json
import re
from pathlib import Path


def js_hash(s: str) -> int:
    """Port of vault-dashboard.html's communityColor() hash, so every live
    viewer agrees on a color for the same community."""
    h = 0
    for ch in s:
        h = (h * 31 + ord(ch)) & 0xFFFFFFFF
    return h % 360


def hsl_to_hex(h: int, s: int, l: int) -> str:
    r, g, b = colorsys.hls_to_rgb(h / 360, l / 100, s / 100)
    return "#{:02x}{:02x}{:02x}".format(round(r * 255), round(g * 255), round(b * 255))


FRONTMATTER_RE = re.compile(r"^---\n(.*?)\n---\n", re.DOTALL)
FIELD_RE = lambda name: re.compile(rf'^{name}:\s*"?([^"\n]*)"?\s*$', re.MULTILINE)
SRC_RE = FIELD_RE("source_file")
LOC_RE = FIELD_RE("location")
COMMUNITY_RE = FIELD_RE("community")
TAGS_BLOCK_RE = re.compile(r"^tags:\n((?:  - .+\n)+)", re.MULTILINE)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--vault-dir", required=True, type=Path, help="Obsidian vault dir (graphify export obsidian output)")
    ap.add_argument("--graph", required=True, type=Path, help="graphify graph.json path")
    ap.add_argument("--out", required=True, type=Path, help="output vault-index.json path")
    args = ap.parse_args()

    vault_dir = args.vault_dir
    md_files = sorted(p for p in vault_dir.glob("*.md"))
    print(f"scanning {len(md_files)} vault notes")

    key_to_filename = {}
    notes = {}
    for p in md_files:
        text = p.read_text(encoding="utf-8")
        m = FRONTMATTER_RE.match(text)
        fm = m.group(1) if m else ""
        src = SRC_RE.search(fm)
        loc = LOC_RE.search(fm)
        comm = COMMUNITY_RE.search(fm)
        tags_m = TAGS_BLOCK_RE.search(fm)
        tags = [line.strip()[2:] for line in tags_m.group(1).splitlines()] if tags_m else []
        src_val = src.group(1) if src else None
        loc_val = loc.group(1) if loc else None
        notes[p.name] = {
            "size": len(text.encode("utf-8")),
            "tags": tags,
            "community_label": comm.group(1) if comm else None,
            "source_file": src_val,
        }
        if src_val and loc_val:
            key_to_filename.setdefault((src_val, loc_val), p.name)

    graph = json.loads(args.graph.read_text(encoding="utf-8"))
    node_id_to_filename = {}
    filename_to_community = {}  # filename -> raw graph community index
    unmatched = 0
    for n in graph["nodes"]:
        key = (n.get("source_file"), n.get("source_location"))
        fname = key_to_filename.get(key)
        if fname:
            node_id_to_filename[n["id"]] = fname
            filename_to_community[fname] = n.get("community")
        else:
            unmatched += 1
    print(f"matched {len(node_id_to_filename)}/{len(graph['nodes'])} graph nodes to vault files ({unmatched} unmatched)")

    edges = []
    seen = set()
    for l in graph["links"]:
        s = node_id_to_filename.get(l["source"])
        t = node_id_to_filename.get(l["target"])
        if not s or not t or s == t:
            continue
        pair = (s, t)
        if pair in seen:
            continue
        seen.add(pair)
        edges.append({"source": s, "target": t})
    print(f"edges: {len(edges)}")

    # Per-community graph-view coloring: a fixed-width `_group-cNNNN` tag per
    # note (safe against substring collisions between differently-named
    # communities, unlike matching on the human-readable label directly) plus
    # a communityGroups list of {query, color, label} the live viewer feeds
    # into WebObsidian's native graph-view "Groups" -- the same mechanism
    # real Obsidian users configure by hand, just pre-populated. Colors are
    # hashed from the labeled community name so every viewer agrees on a
    # color for the same community.
    community_group_tag = {}  # raw community index -> group tag
    community_groups = []
    for fname, note in notes.items():
        raw_comm = filename_to_community.get(fname)
        if raw_comm is None:
            continue
        if raw_comm not in community_group_tag:
            idx = len(community_group_tag)
            tag = f"_group-c{idx:04d}"
            community_group_tag[raw_comm] = tag
            label = note["community_label"] or str(raw_comm)
            color = hsl_to_hex(js_hash(label), 60, 55)
            community_groups.append({"query": tag, "color": color, "label": label})

    graph_nodes = []
    tag_counts = {}
    for fname, note in notes.items():
        label = fname[:-3] if fname.endswith(".md") else fname
        raw_comm = filename_to_community.get(fname)
        group_tag = community_group_tag.get(raw_comm)
        tags = note["tags"] + ([group_tag] if group_tag else [])
        graph_nodes.append({"id": fname, "label": label, "kind": "note", "tags": tags})
        for t in note["tags"]:
            tag_counts[t] = tag_counts.get(t, 0) + 1

    # The vault directory itself is flat (one .md per graph node, see Step 6
    # of the graphify skill) -- there is no real folder structure to walk.
    # But each note's frontmatter carries `source_file`, the original
    # repo-relative path it was extracted from, so we can group notes into a
    # *virtual* folder tree mirroring the source layout without the notes
    # actually moving on disk. File leaves keep `path` as the virtual nested
    # location (what the UI/tree navigation sees) and add `diskPath` -- the
    # real flat filename the shim must fetch from GitHub -- whenever the two
    # diverge (i.e. whenever the note isn't already at vault root).
    UNCLASSIFIED = "(unclassified)"

    def ensure_folder(root, parts):
        node = root
        acc = ""
        for part in parts:
            acc = f"{acc}/{part}" if acc else part
            child = next((c for c in node["children"] if c["type"] == "folder" and c["name"] == part), None)
            if child is None:
                child = {"name": part, "path": acc, "type": "folder", "children": []}
                node["children"].append(child)
            node = child
        return node

    tree = {"name": "", "path": "", "type": "folder", "children": []}
    for fname, note in sorted(notes.items()):
        src = note["source_file"]
        dir_parts = [p for p in Path(src).parent.parts if p not in (".", "")] if src else []
        if not dir_parts:
            dir_parts = [] if src else [UNCLASSIFIED]
        parent = ensure_folder(tree, dir_parts)
        virtual_path = "/".join(dir_parts + [fname]) if dir_parts else fname
        file_node = {"name": fname, "path": virtual_path, "type": "file", "ext": "md", "size": note["size"]}
        if virtual_path != fname:
            file_node["diskPath"] = fname
        parent["children"].append(file_node)

    backlinks = {}
    for e in edges:
        backlinks.setdefault(e["target"], []).append(e["source"])
        backlinks.setdefault(e["source"], [])

    tags_list = [{"tag": t, "count": c} for t, c in sorted(tag_counts.items(), key=lambda kv: -kv[1])]

    data = {
        "builtAtCommit": graph.get("built_at_commit", ""),
        "tree": tree,
        "graph": {"nodes": graph_nodes, "edges": edges},
        "backlinks": backlinks,
        "tags": tags_list,
        "communityGroups": community_groups,
    }

    data_json = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    args.out.write_text(data_json, encoding="utf-8")
    print(f"wrote {args.out} ({args.out.stat().st_size / 1024:.0f} KB)")


if __name__ == "__main__":
    main()
