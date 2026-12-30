"""Rebuild the static project-page assets from the local WorldDraft release.

Run with the workspace's Python (Pillow required). Originals are never modified.
"""
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
import argparse
import csv
import hashlib
import json
import re
import subprocess

SITE = Path(__file__).resolve().parents[1]
ROOT = SITE.parent
OLD = ROOT.parent / 'benchmark_drafts_prompts_results_20261029/results'
NEW = ROOT / 'draft-to-video/results'
RUNTIME = Path.home() / '.cache/codex-runtimes/codex-primary-runtime/dependencies/bin/override'
FFMPEG = ROOT / 'tmp/appendix_a2/pydeps/imageio_ffmpeg/binaries/ffmpeg-macos-aarch64-v9.0'
CASES = ['A01', 'B05', 'C05', 'D06', 'E03', 'F03']
CELLS = [f'P{p}_A{a}' for p in range(3) for a in 'NAC']
MODELS = [
    ('lynnreal', 'LynnReal-Omni 1.0', OLD / 'LynnReal-Omni'),
    ('seedance', 'Seedance 2.5', NEW / 'Seedance2.5-new'),
    ('minimax', 'MiniMax-H3', OLD / 'MiniMax'),
    ('wan3', 'Wan 3.0', NEW / 'Wan3.0'),
    ('bernini', 'Bernini-R', OLD / 'Bernini-R-14B'),
    ('solar', 'SolarRenderer', OLD / 'SolarRenderer'),
    ('wan22', 'Wan2.2-VACE', OLD / 'Wan2.2-VACE-Fun-A14B'),
    ('c2r', 'C2R', NEW / 'C2R'),
    ('vino', 'VINO', OLD / 'VINO'),
    ('univideo', 'UniVideo', OLD / 'UniVideo'),
    ('omniweaving', 'OmniWeaving', OLD / 'OmniWeaving'),
    ('wan21', 'Wan2.1-VACE', OLD / 'Wan_14B'),
]
METRICS = ['preservation', 'realization', 'quality', 'persistence', 'structure',
           'appearance', 'binding', 'adherence', 'retention', 'penalty', 'leakage', 'overall']


def command(args):
    result = subprocess.run([str(x) for x in args], capture_output=True, text=True)
    if result.returncode:
        raise RuntimeError(result.stderr[-3000:])


def figures():
    from PIL import Image

    temp = SITE / '.build'
    temp.mkdir(exist_ok=True)
    for stem, name in [('Figure_overall', 'performance'), ('Figure_teaser', 'worlds'), ('Figure_pipeline', 'workflow')]:
        dest = SITE / 'assets/figures' / (name + '.webp')
        if dest.exists():
            continue
        prefix = temp / name
        command([RUNTIME / 'pdftoppm', '-scale-to', '2600', '-singlefile', '-png',
                 ROOT / 'CVPR_27_WorldDraft/figures' / (stem + '.pdf'), prefix])
        with Image.open(prefix.with_suffix('.png')) as image:
            image = image.convert('RGB')
            if name == 'workflow':
                # Figure 3's top panel is the benchmark; the lower panel is Primer.
                image = image.crop((0, 0, image.width, round(image.height * .704)))
            image.save(dest, 'WEBP', quality=94, method=6)
        prefix.with_suffix('.png').unlink()


def paper_rows():
    text = (ROOT / 'CVPR_27_WorldDraft/sec/3_method.tex').read_text()
    rows = []
    for mid, label, _ in MODELS:
        paper_label = 'LynnReal-Omni' if mid == 'lynnreal' else label
        needle = paper_label.replace(' ', '~')
        line = next(line for line in text.splitlines() if needle + ' \\citep' in line and ' & ' in line)
        cols = line.split(' & ')
        values = [float(re.search(r'[+-]?\d+\.\d+', field).group()) for field in cols[2:]]
        assert len(values) == 12
        rows.append(dict(id=mid, name=label, size=cols[1],
                         type='Commercial' if mid in ['wan3', 'seedance'] else 'Open-weight',
                         **dict(zip(METRICS, values))))
    return sorted(rows, key=lambda row: row['overall'], reverse=True)


def leaderboard():
    # A media rebuild must preserve submissions and scores added after the paper.
    data_file = SITE / 'data.js'
    if data_file.exists():
        payload = data_file.read_text().removeprefix('window.WORLD_DRAFT = ').strip().removesuffix(';')
        rows = json.loads(payload)['leaderboard']
    else:
        rows = paper_rows()
    with (SITE / 'assets/table1.csv').open('w', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=['name', 'size', 'type', *METRICS, 'author_reported_source'],
                                extrasaction='ignore', lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)
    return rows


def encode(job):
    source, relative = job
    dest = SITE / relative
    poster = SITE / relative.replace('videos/', 'posters/').replace('.mp4', '.webp')
    dest.parent.mkdir(parents=True, exist_ok=True)
    poster.parent.mkdir(parents=True, exist_ok=True)
    if not dest.exists():
        temporary = dest.with_suffix('.partial.mp4')
        command([FFMPEG, '-hide_banner', '-loglevel', 'error', '-y', '-i', source,
                 '-t', '5', '-map', '0:v:0', '-an', '-vf',
                 "scale=w='min(832,iw)':h='min(480,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2,setsar=1",
                 '-c:v', 'libx264', '-preset', 'fast', '-crf', '21', '-threads', '2',
                 '-pix_fmt', 'yuv420p', '-movflags', '+faststart', temporary])
        temporary.replace(dest)
    if not poster.exists():
        command([FFMPEG, '-hide_banner', '-loglevel', 'error', '-y', '-ss', '0.25', '-i', dest,
                 '-frames:v', '1', '-vf', 'scale=416:-2', '-c:v', 'libwebp', '-quality', '82', poster])
    return dict(source=str(source.relative_to(ROOT.parent)), output=relative,
                source_bytes=source.stat().st_size, bytes=dest.stat().st_size,
                sha256=hashlib.sha256(dest.read_bytes()).hexdigest())


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--workers', type=int, default=4)
    parser.add_argument('--csv-only', action='store_true', help='Export the current leaderboard without rebuilding media')
    args = parser.parse_args()
    if args.csv_only:
        leaderboard()
        return
    for folder in ['assets/figures', 'assets/videos', 'assets/posters']:
        (SITE / folder).mkdir(parents=True, exist_ok=True)
    selection = json.loads((ROOT / 'output/appendix_d/selection_manifest.json').read_text())
    cases = []
    jobs = []
    for cid in CASES:
        src = selection['cases'][cid]
        cases.append({k: src[k] for k in ['id', 'title', 'category', 'target_prompt', 'highlight_phrases']})
        for cell in CELLS:
            jobs.append((Path(src['video_sources']['draft'][cell]), f'assets/videos/{cid}/draft/{cell}.mp4'))
            for mid, _, source_root in MODELS:
                jobs.append((source_root / cid / cell / 'output.mp4', f'assets/videos/{cid}/{mid}/{cell}.mp4'))
    missing = [str(source) for source, _ in jobs if not source.is_file()]
    assert not missing, missing
    assert len(jobs) == 702
    table = leaderboard()
    data = dict(cases=cases, cells=CELLS, models=[dict(id=mid, name=label) for mid, label, _ in MODELS], leaderboard=table)
    (SITE / 'data.js').write_text('window.WORLD_DRAFT = ' + json.dumps(data, ensure_ascii=False, indent=2) + ';\n')
    print('Input inventory verified: 648 model outputs + 54 drafts.', flush=True)
    records = []
    with ThreadPoolExecutor(max_workers=args.workers + 1) as pool:
        figure_task = pool.submit(figures)
        futures = {pool.submit(encode, job): job for job in jobs}
        for i, future in enumerate(as_completed(futures), 1):
            records.append(future.result())
            if i % 54 == 0 or i == len(jobs):
                print(f'Prepared {i}/{len(jobs)} videos and posters', flush=True)
        figure_task.result()
    (SITE / 'scripts/media_manifest.json').write_text(json.dumps(dict(
        policy='First 5 seconds; original timing; no crop; max 832x480; muted H.264 CRF 21; faststart.',
        records=sorted(records, key=lambda r: r['output'])), indent=2))
    print(f'Complete. Video size: {sum(r["bytes"] for r in records) / 2**20:.1f} MiB', flush=True)


if __name__ == '__main__':
    main()
