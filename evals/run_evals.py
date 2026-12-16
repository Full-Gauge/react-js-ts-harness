#!/usr/bin/env python3
"""Orquestrador e CLI de Avaliação de Agentes (Evals) — React, JS & TS."""

import argparse
from dataclasses import asdict
import json
from pathlib import Path
import subprocess
import sys

BASE_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE_DIR))

from assertions.frontend_spa import check_frontend_spa
from assertions.layer_isolation import check_layer_isolation
from assertions.spec_first import check_spec_first
from assertions.type_safety import check_type_safety

CHECKS = {
    "layer_isolation": check_layer_isolation,
    "type_safety": check_type_safety,
    "frontend_spa": check_frontend_spa,
}

SELF_TEST_CASES = [
    *(("good_solution", name, True) for name in [*CHECKS, "spec_first"]),
    ("bad_layer_leak", "layer_isolation", False),
    ("bad_type_safety", "type_safety", False),
    ("bad_spa", "frontend_spa", False),
]


def default_target() -> Path:
    for cmd in (
        ["git", "rev-parse", "--show-superproject-working-tree"],
        ["git", "rev-parse", "--show-toplevel"],
    ):
        try:
            result = subprocess.run(cmd, capture_output=True, text=True)
            if result.returncode == 0 and result.stdout.strip():
                return Path(result.stdout.strip()).resolve()
        except OSError:
            pass
    return Path.cwd().resolve()


def run_all_evals(target_dir: Path) -> dict:
    results = {name: asdict(check(target_dir)) for name, check in CHECKS.items()}
    if (target_dir / "specs" / "features").exists():
        results["spec_first"] = asdict(check_spec_first(target_dir))
    return results


def run_self_test() -> bool:
    print("=== Auto-teste do harness de evals (React/JS/TS) ===")
    checks = {**CHECKS, "spec_first": check_spec_first}
    all_passed = True
    for fixture, name, should_pass in SELF_TEST_CASES:
        result = checks[name](BASE_DIR / "fixtures" / fixture)
        ok = result.passed == should_pass
        all_passed &= ok
        print(f"[{'+' if ok else '-'}] {fixture} / {name}: esperado {'PASS' if should_pass else 'FAIL'}, obtido {'PASS' if result.passed else 'FAIL'}")
    return all_passed


def main():
    parser = argparse.ArgumentParser(description="Harness de Avaliação (React/JS/TS)")
    parser.add_argument("--target-dir", default=None)
    parser.add_argument("--self-test", action="store_true")
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()

    if args.self_test:
        sys.exit(0 if run_self_test() else 1)

    target = Path(args.target_dir).resolve() if args.target_dir else default_target()
    results = run_all_evals(target)
    any_failed = any(not r["passed"] for r in results.values())

    if args.json:
        print(json.dumps(results, indent=2, ensure_ascii=False))
        sys.exit(1 if any_failed else 0)

    print("\n================ Relatorio de Evals ================")
    print(f"Diretorio alvo: {target}\n")
    for name, result in results.items():
        print(f"{'[ PASS ]' if result['passed'] else '[ FAIL ]'} {name}")
        for violation in result["violations"]:
            print(f"         - {violation}")
    print("====================================================\n")
    print("Resultado: violacoes detectadas." if any_failed else "Resultado: todos os criterios atendidos.")
    sys.exit(1 if any_failed else 0)


if __name__ == "__main__":
    main()
