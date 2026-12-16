"""Seleção dos arquivos avaliados, compartilhada pelas asserções."""

import os
from pathlib import Path

HARNESS_ROOT = Path(__file__).resolve().parents[2]
FIXTURES_ROOT = HARNESS_ROOT / "evals" / "fixtures"
SKIPPED_DIRS = {".git", ".agents", ".wrangler", "node_modules", "dist", "build", "coverage"}


def _inside(path: Path, parent: Path) -> bool:
    return path == parent or parent in path.parents


def iter_files(root: Path, suffixes: set[str]):
    root = root.resolve()
    excluded = [p for p in (HARNESS_ROOT, FIXTURES_ROOT) if not _inside(root, p)]
    for current, dirs, files in os.walk(root):
        current_path = Path(current)
        dirs[:] = [
            d for d in dirs
            if d not in SKIPPED_DIRS and not any(_inside(current_path / d, p) for p in excluded)
        ]
        for name in files:
            if Path(name).suffix.lower() in suffixes:
                yield current_path / name


def read(path: Path) -> str | None:
    try:
        return path.read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError):
        return None


def in_layer(path: Path, root: Path, layer: str) -> bool:
    folders = path.resolve().relative_to(root.resolve()).parts[:-1]
    return any(f.lower() == layer for f in folders)
