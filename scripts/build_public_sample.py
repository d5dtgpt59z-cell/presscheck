#!/usr/bin/env python3
"""Package a completed fictional Cards inspection for static hosting."""

import argparse
import hashlib
import json
from pathlib import Path
import shutil
import struct

ROOT = Path(__file__).resolve().parents[1]
TEMPLATE = ROOT / "public-sample"
OUTPUT = ROOT / "outputs/presscheck-public-sample/presscheck"
ARTIFACTS = ("reference.png", "aligned.png", "overlay.png", "heatmap.png",
             "report.pdf", "report.json")
EXPECTED = {"reference": "cards-master.png", "candidate": "cards-defective.png"}


def dimensions(path):
    with path.open("rb") as handle:
        header = handle.read(24)
    if not header.startswith(b"\x89PNG\r\n\x1a\n") or len(header) != 24:
        raise ValueError(f"Invalid PNG {path.name}")
    return struct.unpack(">II", header[16:24])


def build(inspection):
    report = json.loads((inspection / "report.json").read_text(encoding="utf-8"))
    for role, name in EXPECTED.items():
        source = report["files"][role]
        expected_hash = hashlib.sha256((ROOT / "dataset" / name).read_bytes()).hexdigest()
        if source["name"] != name or source["sha256"] != expected_hash or report["pages"][role] != 0:
            raise ValueError("Provide a completed inspection of the committed defective Cards sample.")
    if report["config"]["ai"] or report["ai"]["available"]:
        raise ValueError("Choose the deterministic run with the AI option off.")
    for image in ARTIFACTS[:4]:
        if dimensions(inspection / image) != (800, 1060):
            raise ValueError(f"Unexpected sample size for {image}")
    if not (inspection / "report.pdf").read_bytes().startswith(b"%PDF-"):
        raise ValueError("The matching PDF report is missing or invalid.")

    assets = OUTPUT / "assets"
    assets.mkdir(parents=True, exist_ok=True)
    for name in ("index.html", "sample.css", "sample.js"):
        shutil.copyfile(TEMPLATE / name, OUTPUT / name)
    for name in ARTIFACTS:
        shutil.copyfile(inspection / name, assets / name)
    fonts = ROOT / "frontend/public/fonts"
    shutil.copyfile(fonts / "BricolageGrotesque.ttf", assets / "BricolageGrotesque.ttf")
    shutil.copyfile(fonts / "OFL-Bricolage.txt", assets / "OFL-Bricolage.txt")
    shutil.copyfile(ROOT / "LICENSE", OUTPUT / "LICENSE.txt")
    payload = {
        "width": 800,
        "height": 1060,
        "status": report["status"],
        "changedArea": report["metrics"]["changed_area_percent"],
        "findings": [{key: item[key] for key in ("id", "title", "severity", "bbox", "recommendation")}
                     for item in report["findings"]],
    }
    (assets / "sample-data.js").write_text(
        "window.presscheckSample = " + json.dumps(payload, ensure_ascii=True, allow_nan=False) + ";\n",
        encoding="utf-8",
    )
    print(OUTPUT)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("inspection", type=Path, help="Completed Cards inspection artifact directory")
    args = parser.parse_args()
    try:
        build(args.inspection)
    except (KeyError, OSError, ValueError) as error:
        parser.exit(1, f"Cannot build the public sample: {error}\n")
