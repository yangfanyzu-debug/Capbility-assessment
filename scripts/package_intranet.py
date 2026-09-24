"""Build a self-contained deployment archive for Linux x86_64 / Python 3.11."""

import argparse
import hashlib
import json
import os
import re
import subprocess
import tempfile
import zipfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PACKAGE_ROOT = "capacity-assessment"


def add_file(archive, source, destination, manifest, base):
    data = source.read_bytes()
    if destination in {"deploy/README.md", "deploy/nginx.conf.example"}:
        data = data.replace(b"__BASE_PATH__", base.encode("ascii"))
        data = data.replace(b"__BASE_PREFIX__", base.rstrip("/").encode("ascii"))
    entry = zipfile.ZipInfo(f"{PACKAGE_ROOT}/{destination}")
    entry.create_system = 3
    entry.external_attr = 0o100644 << 16
    entry.compress_type = zipfile.ZIP_DEFLATED
    archive.writestr(entry, data)
    manifest[destination] = hashlib.sha256(data).hexdigest()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", default="/capacity-assessment/", help="Frontend URL path")
    parser.add_argument(
        "--wheels",
        type=Path,
        required=True,
        help="Directory with Linux x86_64 / Python 3.11 dependency wheels",
    )
    args = parser.parse_args()
    if not re.fullmatch(r"/[A-Za-z0-9_-]+(?:/[A-Za-z0-9_-]+)*/", args.base):
        parser.error("--base must be an absolute URL path ending with /")

    env = os.environ.copy()
    env["VITE_BASE"] = args.base
    subprocess.run(["npm", "run", "build"], cwd=ROOT / "frontend", env=env, check=True)

    files = {
        "systems.json": ROOT / "systems.json",
        "osenv-metadata-profile-response.sample.json": ROOT
        / "osenv-metadata-profile-response.sample.json",
        "osenv-cap-daily-response.sample.json": ROOT / "osenv-cap-daily-response.sample.json",
        "backend/requirements.txt": ROOT / "backend/requirements.txt",
    }
    for path in (ROOT / "backend/app").glob("*.py"):
        files[f"backend/app/{path.name}"] = path
    for path in (ROOT / "mock_upstreams").glob("*.py"):
        files[f"mock_upstreams/{path.name}"] = path
    files["mock_upstreams/README.md"] = ROOT / "mock_upstreams/README.md"
    for path in (ROOT / "frontend/dist").rglob("*"):
        if path.is_file():
            files[f"frontend/dist/{path.relative_to(ROOT / 'frontend/dist').as_posix()}"] = path
    for path in (ROOT / "packaging").glob("*"):
        if path.is_file():
            files[f"deploy/{path.name}"] = path
    wheels = args.wheels.resolve()
    wheel_files = sorted(wheels.glob("*.whl"))
    if not wheel_files:
        parser.error("--wheels must contain .whl files")
    for path in wheel_files:
        files[f"wheels/{path.name}"] = path

    output_dir = ROOT / "artifacts"
    output_dir.mkdir(exist_ok=True)
    base_slug = args.base.strip("/").replace("/", "-") or "root"
    output = output_dir / f"capacity-assessment-{base_slug}-linux-x86_64-py311.zip"
    manifest = {}
    with tempfile.NamedTemporaryFile(dir=output_dir, suffix=".zip", delete=False) as temp:
        temporary = Path(temp.name)
    try:
        with zipfile.ZipFile(temporary, "w", compression=zipfile.ZIP_DEFLATED) as archive:
            for destination, source in sorted(files.items()):
                add_file(archive, source, destination, manifest, args.base)
            manifest_file = zipfile.ZipInfo(f"{PACKAGE_ROOT}/manifest.json")
            manifest_file.create_system = 3
            manifest_file.external_attr = 0o100644 << 16
            manifest_file.compress_type = zipfile.ZIP_DEFLATED
            archive.writestr(
                manifest_file,
                json.dumps(
                    {"base": args.base, "files": manifest}, ensure_ascii=False, indent=2
                ).encode("utf-8"),
            )
        temporary.replace(output)
        output.chmod(0o644)
    finally:
        temporary.unlink(missing_ok=True)

    digest = hashlib.sha256(output.read_bytes()).hexdigest()
    output.with_suffix(output.suffix + ".sha256").write_text(
        f"{digest}  {output.name}\n", encoding="utf-8"
    )
    print(output)
    print(f"SHA256 {digest}")


if __name__ == "__main__":
    main()
