import subprocess
import sys
import os

from pathlib import Path

def run_seed():
    # Run the seed script as a module
    backend_dir = Path(__file__).resolve().parent.parent / "backend"
    result = subprocess.run([sys.executable, "-m", "scripts.seed_demo"], cwd=str(backend_dir), capture_output=True, text=True)
    return result


def test_seed_idempotent():
    # First run
    first = run_seed()
    assert first.returncode == 0, f"First seed failed: {first.stderr}"
    assert "Demo data seeded" in first.stdout
    # Second run should also succeed without duplicate error
    second = run_seed()
    assert second.returncode == 0, f"Second seed failed: {second.stderr}"
    assert "Demo data seeded" in second.stdout
