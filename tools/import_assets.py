#!/usr/bin/env python3
"""Asset importer for The Simpsons: Tapped Out revival.

This tool does NOT download anything from the internet. It imports the files that the
project owner has put into assets/inbox/ (PNG, ZIP, or split ZIP parts name.zip.001,
.002, ... from tools/split-zip.html), sorts them into the local asset library
(assets/library/, not in Git), skips duplicates, can be run again to resume, and writes
the log + catalog state that tools/asset-dashboard.html shows.

Usage:
    python3 tools/import_assets.py            # import everything waiting in assets/inbox
    python3 tools/import_assets.py --dry-run  # show what would happen, change nothing
    python3 tools/import_assets.py --delay 0.5   # pause between candidates (seconds)

Exit code: 0 when no candidate failed, 1 when at least one candidate failed.
"""
import argparse
import datetime
import fnmatch
import hashlib
import json
import os
import re
import shutil
import sys
import time
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PART_RE = re.compile(r"^(?P<base>.+\.zip)\.(?P<num>\d{3,})$", re.IGNORECASE)
MAX_PART_SIZE = 25 * 1024 * 1024  # GitHub web upload limit per file


def now_iso():
    return datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def slug(text):
    return re.sub(r"[^a-z0-9]+", "_", text.lower()).strip("_") or "misc"


def sha256_file(path, chunk=1 << 20):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        while True:
            b = f.read(chunk)
            if not b:
                break
            h.update(b)
    return h.hexdigest()


def load_json(path, default):
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        return default


def save_json(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=1)
        f.write("\n")
    os.replace(tmp, path)


def find_candidates(inbox):
    """Return upload candidates from the inbox: single PNGs, ZIPs, split ZIP parts."""
    out = []
    if not os.path.isdir(inbox):
        return out
    parts = {}
    for name in sorted(os.listdir(inbox)):
        path = os.path.join(inbox, name)
        if not os.path.isfile(path) or name.startswith("."):
            continue
        low = name.lower()
        if low.endswith(".png"):
            out.append({"kind": "png", "name": name, "base": name, "paths": [path]})
            continue
        if low.endswith(".zip"):
            out.append({"kind": "zip", "name": name, "base": name, "paths": [path]})
            continue
        m = PART_RE.match(name)
        if m:
            parts.setdefault(m.group("base"), []).append((int(m.group("num")), name, path))
    for base in sorted(parts):
        items = sorted(parts[base])
        nums = [n for n, _, _ in items]
        ok = nums[0] == 1 and all(b == a + 1 for a, b in zip(nums, nums[1:]))
        out.append({
            "kind": "parts", "name": base, "base": base, "paths": [p for _, _, p in items],
            "parts": len(items), "parts_ok": ok,
            "parts_detail": ", ".join("part %03d %s" % (n, "%d bytes" % os.path.getsize(p)) for n, _, p in items),
        })
    return out


def match_entry(catalog, base_name):
    """Find the catalog entry whose match patterns fit the uploaded name."""
    low = base_name.lower()
    for entry in catalog["assets"]:
        for pat in entry.get("match", []):
            if fnmatch.fnmatch(low, pat.lower()):
                return entry
    return None


def safe_extract(zip_path, dest, log_errors):
    """Extract one ZIP into dest. Reject paths that would leave dest. Returns (files, bytes)."""
    files = 0
    total = 0
    dest_abs = os.path.abspath(dest)
    with zipfile.ZipFile(zip_path) as z:
        for info in z.infolist():
            if info.is_dir():
                continue
            name = info.filename.replace("\\", "/")
            if name.startswith("/") or re.match(r"^[A-Za-z]:", name):
                log_errors.append("ZIP entry rejected (absolute path): " + name)
                continue
            target = os.path.abspath(os.path.join(dest_abs, name))
            if not (target == dest_abs or target.startswith(dest_abs + os.sep)):
                log_errors.append("ZIP entry rejected (path leaves folder): " + name)
                continue
            os.makedirs(os.path.dirname(target), exist_ok=True)
            with z.open(info) as src, open(target, "wb") as out:
                shutil.copyfileobj(src, out)
            files += 1
            total += info.file_size
    return files, total


def main():
    ap = argparse.ArgumentParser(description="Import owner-uploaded sprite files from assets/inbox/ into the asset library. Never downloads from the internet.")
    ap.add_argument("--inbox", default=os.path.join(ROOT, "assets", "inbox"))
    ap.add_argument("--library", default=os.path.join(ROOT, "assets", "library"))
    ap.add_argument("--catalog", default=os.path.join(ROOT, "assets", "catalog.json"))
    ap.add_argument("--state", default=os.path.join(ROOT, "assets", "import-state.json"))
    ap.add_argument("--log", default=os.path.join(ROOT, "assets", "import-log.json"))
    ap.add_argument("--delay", type=float, default=0.0, help="seconds to wait between candidates")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    catalog = load_json(args.catalog, None)
    if catalog is None:
        print("Catalog not found: " + args.catalog, file=sys.stderr)
        return 1
    state = load_json(args.state, {"imported": {}})
    log = load_json(args.log, {"entries": []})
    entries_by_key = {a["key"]: a for a in catalog["assets"]}

    cands = find_candidates(args.inbox)
    tmpdir = os.path.join(args.library, ".tmp")
    run_entries = []
    failed = 0
    print("Import run %s — %d candidate(s) in %s" % (now_iso(), len(cands), args.inbox))

    for cand in cands:
        base = cand["base"]
        rec = {"when": now_iso(), "candidate": cand["name"], "kind": cand["kind"]}
        entry = None
        try:
            if cand["kind"] == "parts":
                if not cand.get("parts_ok", False):
                    raise ValueError("split parts are not a complete run starting at .001 (%s)" % cand.get("parts_detail", ""))
                big = [os.path.getsize(p) for p in cand["paths"][:-1]]
                if any(s > MAX_PART_SIZE for s in big):
                    # not fatal: we can still join, only a warning for GitHub uploads
                    rec["warning"] = "a part is larger than 25 MB (GitHub web upload limit)"
            entry = match_entry(catalog, base)
            if entry is None:
                rec.update(status="skipped", reason="no catalog entry matches this file name")
                run_entries.append(rec)
                print("  SKIP  %-55s no catalog match" % base[:55])
                continue
            rec["key"] = entry["key"]
            rec["category"] = entry["category"]
            cat = slug(entry["category"])
            dest = os.path.join(args.library, cat, entry["key"])

            # Build one local archive/file to hash: join parts in a temp file.
            src_path = cand["paths"][0]
            joined = None
            if cand["kind"] == "parts":
                if not args.dry_run:
                    os.makedirs(tmpdir, exist_ok=True)
                    joined = os.path.join(tmpdir, base)
                    with open(joined, "wb") as out:
                        for p in cand["paths"]:
                            with open(p, "rb") as f:
                                shutil.copyfileobj(f, out, 1 << 20)
                    src_path = joined
                else:
                    src_path = cand["paths"][0]
            digest = None if (args.dry_run and cand["kind"] == "parts") else sha256_file(src_path)

            if digest and digest in state["imported"]:
                prev = state["imported"][digest]
                rec.update(status="skipped", reason="same file already imported as %s" % prev.get("key"), sha256=digest)
                run_entries.append(rec)
                print("  SKIP  %-55s duplicate of earlier import (%s)" % (base[:55], prev.get("key")))
                continue

            if args.dry_run:
                rec.update(status="would_import", target=os.path.relpath(dest, ROOT), sha256=digest)
                run_entries.append(rec)
                print("  PLAN  %-55s -> %s" % (base[:55], rec["target"]))
                continue

            errors = []
            if cand["kind"] == "png":
                os.makedirs(dest, exist_ok=True)
                shutil.copy2(src_path, os.path.join(dest, cand["name"]))
                nfiles, nbytes = 1, os.path.getsize(src_path)
            else:
                if os.path.isdir(dest):
                    shutil.rmtree(dest)  # clean start, so an interrupted run can resume safely
                os.makedirs(dest, exist_ok=True)
                nfiles, nbytes = safe_extract(src_path, dest, errors)
            if joined and os.path.exists(joined):
                os.remove(joined)
            rec.update(status="imported", target=os.path.relpath(dest, ROOT), files=nfiles, bytes=nbytes,
                       sha256=digest)
            if errors:
                rec["errors"] = errors
                failed += 1
                rec["status"] = "failed"
                print("  FAIL  %-55s %d file(s), %d rejected ZIP entries" % (base[:55], nfiles, len(errors)))
            else:
                print("  OK    %-55s -> %s (%d file(s), %.1f MB)" % (base[:55], rec["target"], nfiles, nbytes / 1048576.0))
            state["imported"][digest] = {"key": entry["key"], "category": entry["category"], "when": rec["when"],
                                         "target": rec["target"], "files": nfiles, "bytes": nbytes}
            if rec["status"] == "imported":
                entry["status"] = "imported"
                entry["import"] = {"target": rec["target"], "files": nfiles, "bytes": nbytes, "sha256": digest, "when": rec["when"]}
            run_entries.append(rec)
        except Exception as exc:  # keep going: one bad file must not stop the run
            failed += 1
            rec.update(status="failed", error="%s: %s" % (type(exc).__name__, exc))
            if entry is not None and entry.get("status") != "imported":
                entry["status"] = "failed"
                entry["error"] = rec["error"]
            run_entries.append(rec)
            print("  FAIL  %-55s %s" % (base[:55], rec["error"]))
        if args.delay:
            time.sleep(args.delay)

    # clean the temp folder
    if not args.dry_run and os.path.isdir(tmpdir) and not os.listdir(tmpdir):
        os.rmdir(tmpdir)

    if args.dry_run:
        print("Dry run: nothing was changed.")
        return 0

    log["entries"] = (log.get("entries", []) + run_entries)[-400:]
    log["updated"] = now_iso()
    log["last_run"] = {"when": now_iso(), "candidates": len(cands),
                       "imported": sum(1 for e in run_entries if e.get("status") == "imported"),
                       "skipped": sum(1 for e in run_entries if e.get("status") == "skipped"),
                       "failed": sum(1 for e in run_entries if e.get("status") == "failed")}
    save_json(args.log, log)
    save_json(args.state, state)
    save_json(args.catalog, catalog)

    counts = {"imported": 0, "awaiting_upload": 0, "failed": 0}
    for a in catalog["assets"]:
        counts[a.get("status", "awaiting_upload")] = counts.get(a.get("status", "awaiting_upload"), 0) + 1
    print("Catalog: %d entries — imported %d, awaiting upload %d, failed %d" % (
        len(catalog["assets"]), counts.get("imported", 0), counts.get("awaiting_upload", 0), counts.get("failed", 0)))
    print("Log: %s — dashboard data ready for tools/asset-dashboard.html" % os.path.relpath(args.log, ROOT))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
