#!/usr/bin/env python3
"""Validate and render local PlantUML sources into SVG and PNG artifacts."""

from __future__ import annotations

import argparse
import os
from pathlib import Path
import shutil
import subprocess
import sys
import xml.etree.ElementTree as ET


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--jar", type=Path, help="Path to a local PlantUML JAR")
    parser.add_argument("--check", action="store_true", help="Check sources only")
    args = parser.parse_args()

    root = Path(__file__).resolve().parent
    sources = sorted((root / "sources").glob("*.puml"))
    if not sources:
        parser.error("No .puml source files found")

    jar = args.jar
    if jar is None and os.environ.get("PLANTUML_JAR"):
        jar = Path(os.environ["PLANTUML_JAR"])
    if jar is not None:
        jar = jar.expanduser().resolve()
        if not jar.is_file():
            parser.error(f"JAR not found: {jar}")
        java = shutil.which("java")
        if not java:
            parser.error("Java is required when using --jar")
        command = [java, "-Djava.awt.headless=true", "-jar", str(jar)]
    else:
        plantuml = shutil.which("plantuml")
        if not plantuml:
            parser.error("Install PlantUML or provide --jar /path/to/plantuml.jar")
        command = [plantuml]

    filenames = [str(source) for source in sources]
    try:
        subprocess.run(
            [*command, "-charset", "UTF-8", "-checkonly", *filenames],
            cwd=root,
            check=True,
            timeout=60,
        )
        print(f"Syntax valid: {len(sources)} diagrams", flush=True)
        if args.check:
            return 0

        output = root / "diagrams"
        output.mkdir(exist_ok=True)
        for format_name in ("svg", "png"):
            subprocess.run(
                [
                    *command,
                    "-charset", "UTF-8",
                    "-nometadata",
                    f"-t{format_name}",
                    "-o", str(output),
                    *filenames,
                ],
                cwd=root,
                check=True,
                timeout=60,
            )
        for source in sources:
            svg = output / f"{source.stem}.svg"
            png = output / f"{source.stem}.png"
            if not svg.is_file() or not png.is_file():
                raise RuntimeError(f"Missing output for {source.name}")
            element = ET.parse(svg).getroot()
            if not element.tag.endswith("svg") or not png.read_bytes().startswith(
                bytes([137, 80, 78, 71, 13, 10, 26, 10])
            ):
                raise RuntimeError(f"Invalid output for {source.name}")
        print(f"Rendered {len(sources)} SVG and {len(sources)} PNG files in {output}")
        return 0
    except (subprocess.CalledProcessError, subprocess.TimeoutExpired, RuntimeError) as error:
        print(f"PlantUML render failed: {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
