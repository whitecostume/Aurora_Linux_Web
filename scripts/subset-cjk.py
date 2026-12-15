#!/usr/bin/env python3
"""Rebuild the zh-CN Noto Sans SC webfont subset.

The site ships Inter, JetBrains Mono, and a small Noto Sans SC subset (OFL 1.1)
so Chinese copy renders with the design baseline instead of an OS fallback.

    python scripts/subset-cjk.py

Requires: fontTools + brotli (`pip install fonttools brotli`).
The source font defaults to the sibling design repository and can be overridden
with NOTO_SANS_SC_SOURCE=/path/to/NotoSansSC-VF.ttf.
"""
from __future__ import annotations

import json
import os
import sys
import tempfile
from pathlib import Path

from fontTools.subset import main as subset_main

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_SOURCE = (
    ROOT.parent / "Aurora_Design" / "aurora-studio" / "fonts" / "NotoSansSC-VF.ttf"
)
OUT = ROOT / "assets" / "fonts" / "noto-sans-sc-site.woff2"


def main() -> None:
    source = Path(os.environ.get("NOTO_SANS_SC_SOURCE", DEFAULT_SOURCE))
    if not source.exists():
        raise SystemExit(
            f"Noto Sans SC source not found: {source}\n"
            "Set NOTO_SANS_SC_SOURCE to the variable TTF."
        )

    zh = json.loads((ROOT / "src" / "i18n" / "zh-CN.json").read_text(encoding="utf-8"))
    text = set(json.dumps(zh, ensure_ascii=False))
    for name in ("template.html", "og.html"):
        text.update((ROOT / "src" / name).read_text(encoding="utf-8"))
    text.update(chr(c) for c in range(0x20, 0x7F))
    chars = "".join(sorted(c for c in text if c not in "\n\r\t"))

    with tempfile.NamedTemporaryFile("w", encoding="utf-8", suffix=".txt", delete=False) as f:
        f.write(chars)
        text_file = f.name
    try:
        sys.argv = [
            "pyftsubset",
            str(source),
            f"--text-file={text_file}",
            "--flavor=woff2",
            f"--output-file={OUT}",
            "--layout-features=*",
            "--no-hinting",
        ]
        subset_main()
    finally:
        os.unlink(text_file)

    print(f"{OUT.relative_to(ROOT)}: {OUT.stat().st_size // 1024} KB, {len(chars)} characters")


if __name__ == "__main__":
    main()
