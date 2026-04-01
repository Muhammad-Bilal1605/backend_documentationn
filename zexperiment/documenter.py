"""
NestJS Controller → Swagger Annotation Generator
Phases:
  1. Find all controller.ts files under a src path
  2. Use AI to extract all methods from each controller
  3. Use AI to resolve imports (DTOs, Services) for each method
  4. Read the resolved files and extract the relevant code
  5. Use AI to generate Swagger decorators for each method
"""

import os
import sys
import json
import re
from pathlib import Path
from typing import Optional

from langchain_ollama import ChatOllama
from langchain_core.messages import HumanMessage, SystemMessage

# ──────────────────────────────────────────────
# Config
# ──────────────────────────────────────────────
OLLAMA_MODEL    = "qwen2.5-coder:14b"
OLLAMA_BASE_URL = "http://localhost:11434"

llm = ChatOllama(model=OLLAMA_MODEL, base_url=OLLAMA_BASE_URL, temperature=0)


# ──────────────────────────────────────────────
# Helpers
# ──────────────────────────────────────────────
def ask(system: str, user: str) -> str:
    """Send a prompt to Ollama and return the text response."""
    response = llm.invoke([
        SystemMessage(content=system),
        HumanMessage(content=user),
    ])
    return response.content.strip()


def read_file(path: str) -> str:
    try:
        return Path(path).read_text(encoding="utf-8")
    except Exception as e:
        return f"[ERROR reading {path}: {e}]"


def resolve_relative_path(controller_path: str, relative_import: str) -> Optional[str]:
    """
    Resolve a TypeScript relative import to an absolute file path.
    Tries .ts, then /index.ts extensions.
    """
    base_dir = Path(controller_path).parent
    clean = relative_import.strip().strip("'\"")
    candidates = [
        base_dir / (clean + ".ts"),
        base_dir / clean / "index.ts",
        base_dir / clean,           # already has extension
    ]
    for c in candidates:
        if c.exists():
            return str(c.resolve())
    return None


def extract_json(text: str) -> str:
    """Strip markdown fences and return raw JSON string."""
    text = re.sub(r"```(?:json)?", "", text)
    text = text.replace("```", "").strip()
    return text


# ──────────────────────────────────────────────
# Phase 1 – Discover controller files
# ──────────────────────────────────────────────
def find_controllers(src_path: str) -> list[str]:
    """Recursively find all *.controller.ts files under src_path."""
    found = []
    for p in Path(src_path).rglob("*.controller.ts"):
        found.append(str(p.resolve()))
    print(f"\n[Phase 1] Found {len(found)} controller file(s).")
    for f in found:
        print(f"  • {f}")
    return found


# ──────────────────────────────────────────────
# Phase 2 – Extract methods via AI
# ──────────────────────────────────────────────
EXTRACT_METHODS_SYSTEM = """You are a TypeScript code analyser.
Given the full source of a NestJS controller file, return ONLY valid JSON —
no markdown fences, no explanation — in this exact shape:

{
  "controller_class": "<ClassName>",
  "methods": [
    {
      "name": "<methodName>",
      "http_method": "GET|POST|PUT|PATCH|DELETE|...",
      "route": "<route string or empty>",
      "raw_code": "<the full method source including decorators>"
    }
  ]
}
"""

def extract_methods(controller_path: str) -> dict:
    """Use AI to parse methods out of a controller file."""
    source = read_file(controller_path)
    print(f"\n[Phase 2] Extracting methods from: {Path(controller_path).name}")

    raw = ask(EXTRACT_METHODS_SYSTEM,
              f"Controller source:\n\n{source}")
    try:
        data = json.loads(extract_json(raw))
        print(f"  → {len(data.get('methods', []))} method(s) found: "
              f"{[m['name'] for m in data.get('methods', [])]}")
        return data
    except json.JSONDecodeError:
        print("  [WARN] Could not parse AI response as JSON. Raw:")
        print(raw[:500])
        return {"controller_class": "Unknown", "methods": []}


# ──────────────────────────────────────────────
# Phase 3 – Resolve imports for each method
# ──────────────────────────────────────────────
RESOLVE_IMPORTS_SYSTEM = """You are a TypeScript import resolver.
Given:
  - A method's source code
  - The full import section of the controller file
  - The constructor of the controller (for injected services)

Return ONLY valid JSON (no markdown, no prose) like:

{
  "dependencies": [
    {
      "kind": "dto" | "service" | "other",
      "identifier": "<TypeScript class/interface name>",
      "import_path": "<the raw string from the import statement, e.g. ./dtos/auth.dtos>",
      "target_function_or_class": "<what we need from that file, e.g. signUp method or AuthDto class>"
    }
  ]
}

Only include items actually used by THIS specific method.
"""

def resolve_imports_for_method(method: dict, controller_source: str) -> list[dict]:
    """Ask AI which imports a specific method depends on."""
    # Extract import block and constructor from source
    import_block = "\n".join(
        line for line in controller_source.splitlines()
        if line.strip().startswith("import ")
    )
    # Crude constructor extraction
    ctor_match = re.search(r"constructor\s*\([^)]*\)", controller_source, re.DOTALL)
    constructor_text = ctor_match.group(0) if ctor_match else "(no constructor found)"

    prompt = (
        f"Method code:\n{method['raw_code']}\n\n"
        f"Import statements:\n{import_block}\n\n"
        f"Constructor:\n{constructor_text}"
    )
    raw = ask(RESOLVE_IMPORTS_SYSTEM, prompt)
    try:
        data = json.loads(extract_json(raw))
        return data.get("dependencies", [])
    except json.JSONDecodeError:
        print(f"    [WARN] Could not parse imports for {method['name']}")
        return []


# ──────────────────────────────────────────────
# Phase 4 – Read the relevant parts of dep files
# ──────────────────────────────────────────────
EXTRACT_RELEVANT_SYSTEM = """You are a TypeScript code extractor.
Given a TypeScript file and a target identifier (class, interface, function, or method),
return ONLY the source block for that identifier — nothing else.
If it is a method inside a service, return the full method body.
If it is a DTO/interface, return the full class/interface definition.
Do NOT include markdown fences.
"""

def extract_relevant_code(file_path: str, target: str) -> str:
    """Extract just the relevant class/method/DTO from a file."""
    source = read_file(file_path)
    if source.startswith("[ERROR"):
        return source
    result = ask(
        EXTRACT_RELEVANT_SYSTEM,
        f"File:\n{source}\n\nTarget identifier: {target}"
    )
    return result


def gather_dependency_code(deps: list[dict], controller_path: str) -> list[dict]:
    """Resolve paths and extract relevant code for each dependency."""
    enriched = []
    for dep in deps:
        import_path = dep.get("import_path", "")
        if not import_path.startswith("."):
            # Skip third-party packages (e.g. @nestjs/common)
            dep["resolved_code"] = "[external package — skipped]"
            enriched.append(dep)
            continue

        abs_path = resolve_relative_path(controller_path, import_path)
        if not abs_path:
            dep["resolved_code"] = f"[File not found for import: {import_path}]"
            enriched.append(dep)
            continue

        dep["resolved_path"] = abs_path
        target = dep.get("target_function_or_class", dep["identifier"])
        print(f"    Reading {Path(abs_path).name} → {target}")
        dep["resolved_code"] = extract_relevant_code(abs_path, target)
        enriched.append(dep)
    return enriched


# ──────────────────────────────────────────────
# Phase 5 – Generate Swagger decorators
# ──────────────────────────────────────────────
SWAGGER_GEN_SYSTEM = """You are a NestJS Swagger documentation expert.
Given a controller method and its dependency code (DTOs, service methods), generate
the appropriate NestJS Swagger decorators.

Output ONLY valid TypeScript decorator code — no explanations, no markdown fences.
Use these decorators from @nestjs/swagger where applicable:
  @ApiTags(...)         — on the controller class (include it as a comment if already present)
  @ApiOperation(...)   — summary + description
  @ApiBody(...)        — for request body (POST/PUT/PATCH with DTO)
  @ApiParam(...)       — for URL parameters
  @ApiQuery(...)       — for query params
  @ApiResponse(...)    — at least one success response; add common error responses

Format the output as ready-to-paste decorators ABOVE the method signature.
Include necessary import statements at the top as a comment block like:
// IMPORTS NEEDED:
// import { ApiTags, ApiOperation, ... } from '@nestjs/swagger';
"""

def generate_swagger(method: dict, deps: list[dict], controller_class: str) -> str:
    """Use AI to generate Swagger decorators for one method."""
    dep_summary = "\n\n".join(
        f"=== {d['kind'].upper()}: {d['identifier']} "
        f"(from {d.get('import_path','?')}) ===\n{d.get('resolved_code','N/A')}"
        for d in deps
    )
    prompt = (
        f"Controller class: {controller_class}\n\n"
        f"Method:\n{method['raw_code']}\n\n"
        f"Dependencies:\n{dep_summary}"
    )
    return ask(SWAGGER_GEN_SYSTEM, prompt)


# ──────────────────────────────────────────────
# Orchestrator
# ──────────────────────────────────────────────
def process_controller(controller_path: str) -> dict:
    """Run all phases for a single controller file."""
    print(f"\n{'='*60}")
    print(f"Processing: {controller_path}")
    print('='*60)

    controller_source = read_file(controller_path)

    # Phase 2
    parsed = extract_methods(controller_path)
    controller_class = parsed.get("controller_class", "Unknown")
    methods = parsed.get("methods", [])

    results = []
    for method in methods:
        print(f"\n  [Phase 3] Resolving imports for: {method['name']}")
        deps = resolve_imports_for_method(method, controller_source)
        print(f"    → {len(deps)} dependency/ies identified")

        print(f"  [Phase 4] Gathering dependency code for: {method['name']}")
        enriched_deps = gather_dependency_code(deps, controller_path)

        print(f"  [Phase 5] Generating Swagger decorators for: {method['name']}")
        swagger_code = generate_swagger(method, enriched_deps, controller_class)

        results.append({
            "method": method["name"],
            "http_method": method.get("http_method", ""),
            "route": method.get("route", ""),
            "swagger_decorators": swagger_code,
        })
        print(f"    ✓ Done")

    return {
        "controller_file": controller_path,
        "controller_class": controller_class,
        "methods": results,
    }


def run_pipeline(src_path: str, output_dir: str = "./swagger_output"):
    """Entry point: run all phases over all controllers."""
    os.makedirs(output_dir, exist_ok=True)

    # Phase 1
    controllers = find_controllers(src_path)
    if not controllers:
        print("No controller files found. Exiting.")
        return

    all_results = []
    for ctrl in controllers:
        result = process_controller(ctrl)
        all_results.append(result)

        # Write per-controller output
        ctrl_name = Path(ctrl).stem  # e.g. auth.controller
        out_file = Path(output_dir) / f"{ctrl_name}.swagger.ts"
        write_swagger_output(result, out_file)

    # Write combined JSON summary
    summary_path = Path(output_dir) / "swagger_summary.json"
    summary_path.write_text(json.dumps(all_results, indent=2), encoding="utf-8")
    print(f"\n[Done] Summary written to {summary_path}")
    print(f"[Done] Swagger files written to {output_dir}/")


def write_swagger_output(result: dict, out_path: Path):
    """Write generated decorators to a .ts file."""
    lines = [
        f"// ============================================================",
        f"// Auto-generated Swagger decorators for: {result['controller_class']}",
        f"// Source: {result['controller_file']}",
        f"// ============================================================",
        "",
    ]
    for m in result["methods"]:
        lines.append(f"// ─── {m['http_method']} {m['route']}  →  {m['method']}() ───")
        lines.append(m["swagger_decorators"])
        lines.append("")

    out_path.write_text("\n".join(lines), encoding="utf-8")
    print(f"  Wrote: {out_path}")


# ──────────────────────────────────────────────
# CLI
# ──────────────────────────────────────────────
if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python main.py <path-to-src-folder> [output-dir]")
        sys.exit(1)

    src      = sys.argv[1]
    out_dir  = sys.argv[2] if len(sys.argv) > 2 else "./swagger_output"
    run_pipeline(src, out_dir)




    # python ./zexperiment/documenter.py ./src./my_swagger_output
