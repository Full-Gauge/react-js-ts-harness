"""Assertion: Valida se funcionalidades em specs/features possuem critérios CA-XX e Dado/Quando/Então."""

from dataclasses import dataclass, field
from pathlib import Path
import re


@dataclass
class SpecFirstResult:
    passed: bool
    violations: list[str] = field(default_factory=list)


def _collect_spec_files(features_dir: Path) -> list[Path]:
    """Suporta specs em arquivo único (specs/features/*.md) e em pasta (specs/features/*/spec.md)."""
    spec_files: list[Path] = []
    if not features_dir.exists():
        return spec_files

    spec_files.extend(sorted(features_dir.glob("*.md")))
    for subdir in sorted(features_dir.iterdir()):
        if subdir.is_dir():
            spec_md = subdir / "spec.md"
            if spec_md.exists():
                spec_files.append(spec_md)

    return spec_files


def check_spec_first(root_dir: Path) -> SpecFirstResult:
    violations = []
    features_dir = root_dir / "specs" / "features"
    spec_files = _collect_spec_files(features_dir)

    if not spec_files:
        violations.append(
            "Nenhum arquivo de especificação encontrado em specs/features/*.md ou specs/features/*/spec.md"
        )
        return SpecFirstResult(passed=False, violations=violations)

    for spec_file in spec_files:
        try:
            content = spec_file.read_text(encoding="utf-8")
        except Exception:
            continue

        label = str(spec_file.relative_to(features_dir)).replace("\\", "/")

        if not re.findall(r"\bCA-\d{2}\b", content):
            violations.append(f"[{label}] Não contém critérios de aceite (ex: CA-01)")

        has_given_when_then = (
            re.search(r"\bDado\b", content, re.IGNORECASE)
            and re.search(r"\bQuando\b", content, re.IGNORECASE)
            and re.search(r"\bEnt[aã]o\b", content, re.IGNORECASE)
        )
        if not has_given_when_then:
            violations.append(f"[{label}] Critérios devem seguir Dado / Quando / Então")

    return SpecFirstResult(passed=len(violations) == 0, violations=violations)
