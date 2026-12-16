#!/bin/sh
set -eu

harness=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
python3 "$harness/evals/run_evals.py"
