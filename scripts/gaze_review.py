"""Predict first-time-visitor gaze on a UI screenshot with VLM Run's Orion (OpenAI-compatible API).

Usage: python gaze_review.py <screenshot.png> --job "Sign up for the free trial" [--model vlmrun-orion-1:auto]
Needs VLMRUN_API_KEY in the environment. Prints a JSON report (see references/gaze-review.md).
Exit code 2 = no API key (do the review yourself from the screenshot instead).
"""
import argparse, base64, json, os, pathlib, sys, urllib.error, urllib.request

PROMPT = """You are an eye-tracking and UX expert. Predict how a first-time visitor's eyes move over this UI screenshot ({w}).
The visitor's job on this screen: "{job}".
Base predictions on visual salience (size, contrast, color isolation, faces, position, whitespace) and known scanning patterns (F, layer-cake, spotted).
Return ONLY a JSON object with these keys:
{{
  "first_fixation": {{"element": str, "why": str}},
  "scan_path": [str, ...],              // next 4-6 fixations in order, as short element descriptions
  "primary_action": {{"element": str, "found_at_fixation": int, "is_strongest_interactive": bool}},
  "competitors": [{{"element": str, "why": str}}],
  "five_second_clarity": {{"verdict": "yes"|"partly"|"no", "why": str}},
  "clutter": int,                       // 1 calm .. 5 overloaded
  "slop_tells": [str],                  // generic AI-template patterns you see, if any
  "fixes": [str, str, str]              // highest impact first, concrete
}}"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("image")
    ap.add_argument("--job", required=True)
    ap.add_argument("--model", default=os.environ.get("QUXI_GAZE_MODEL", "vlmrun-orion-1:auto"))
    ap.add_argument("--base-url", default=os.environ.get("VLMRUN_BASE_URL", "https://api.vlm.run/v1/openai"))
    ap.add_argument("--timeout", type=int, default=300)
    a = ap.parse_args()

    key = os.environ.get("VLMRUN_API_KEY")
    if not key:
        print("VLMRUN_API_KEY is not set — review the screenshot yourself using references/gaze-review.md", file=sys.stderr)
        sys.exit(2)

    img = pathlib.Path(a.image)
    b64 = base64.b64encode(img.read_bytes()).decode()
    size = img.stem.split("-")[-1]
    body = {
        "model": a.model,
        "messages": [{"role": "user", "content": [
            {"type": "text", "text": PROMPT.format(job=a.job, w=size)},
            {"type": "image_url", "image_url": {"url": f"data:image/png;base64,{b64}"}},
        ]}],
        "response_format": {"type": "json_object"},
    }
    req = urllib.request.Request(a.base_url.rstrip("/") + "/chat/completions", data=json.dumps(body).encode(),
                                 headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=a.timeout) as r:
            data = json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit(f"HTTP {e.code}: {e.read().decode(errors='replace')[:500]}")
    text = data["choices"][0]["message"]["content"]
    if isinstance(text, list):
        text = "".join(p.get("text", "") for p in text if isinstance(p, dict))
    start, end = text.find("{"), text.rfind("}")
    try:
        report = json.loads(text[start:end + 1])
    except Exception:
        print(text)
        sys.exit("Model did not return valid JSON (raw output above).")
    report["_image"] = str(img)
    pa = report.get("primary_action", {})
    report["_pass"] = bool(isinstance(pa.get("found_at_fixation"), int) and pa["found_at_fixation"] <= 3
                           and report.get("five_second_clarity", {}).get("verdict") == "yes"
                           and isinstance(report.get("clutter"), int) and report["clutter"] <= 2)
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
