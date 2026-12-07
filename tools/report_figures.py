"""Regenerate WaveSim figures from one CPU sweep and one GPU evidence folder."""
import argparse
import csv
import math
import sqlite3
from pathlib import Path
from html import escape


def series(path, backend, column, **filters):
    values = {}
    with path.open() as f:
        for row in csv.DictReader(f):
            if row['backend'] != backend or any(row[k] != str(v) for k, v in filters.items()):
                continue
            key = int(row['threads'] if column == 'total_speedup' else row['grid'])
            if key in values or int(row['runs']) != 3:
                raise ValueError('Expected one three-trial summary per point')
            values[key] = float(row[column])
    return values


def phases(db):
    with sqlite3.connect(db.resolve().as_uri() + '?mode=ro', uri=True) as con:
        def total(table, where='1'):
            n, ns = con.execute('SELECT count(*), sum(end-start) FROM ' +
                                table + ' WHERE ' + where).fetchone()
            if not n:
                raise ValueError('Missing trace events: ' + where)
            return ns / 1e6
        kernel = 'CUPTI_ACTIVITY_KIND_KERNEL'
        copy = 'CUPTI_ACTIVITY_KIND_MEMCPY'
        overlap = con.execute('''SELECT sum(min(k.end,n.end)-max(k.start,n.start))
            FROM CUPTI_ACTIVITY_KIND_KERNEL k JOIN NVTX_EVENTS n
            ON n.start < k.end AND k.start < n.end
            WHERE n.text='CPU stencil' ''').fetchone()[0] or 0
        return [('CPU stencil', total('NVTX_EVENTS', "text='CPU stencil'")),
                ('GPU kernels', total(kernel)),
                ('Host to device', total(copy, 'copyKind=1 AND bytes=65536')),
                ('Device to host', total(copy, 'copyKind=2 AND bytes=65536')),
                ('Explicit GPU wait', total('NVTX_EVENTS', "text='GPU wait'"))], overlap / 1e6


def chart(file, title, labels, lines, ticks, log=False, bars=None, note=''):
    parts = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 430">',
             '<rect width="800" height="430" fill="white"/>',
             '<g font-family="Arial,sans-serif" fill="#172735" font-size="15">']

    def text(x, y, value, size=15):
        parts.append(f'<text x="{x}" y="{y}" font-size="{size}">{escape(str(value))}</text>')

    text(24, 33, title, 21)
    if bars:
        for i, (label, v) in enumerate(bars):
            y = 73 + 59*i
            width = 510*v/max(val for _, val in bars)
            text(24, y+19, label)
            parts.append(f'<rect x="170" y="{y}" width="{width}" height="25" fill="#265873"/>')
            text(180+width, y+19, f'{v:.2f} ms')
    else:
        def ypos(v):
            scale = math.log if log else float
            return 353 - 250*(scale(v)-scale(ticks[0]))/(scale(ticks[-1])-scale(ticks[0]))
        for tick in ticks:
            y = ypos(tick)
            text(16, y+5, tick)
            parts.append(f'<path d="M82 {y}H765" stroke="#cdd3d7"/>')
        for i, label in enumerate(labels):
            text(87+650*i/(len(labels)-1), 381, label)
        for j, (name, values) in enumerate(lines):
            if sorted(values) != labels:
                raise ValueError(f'Incomplete series: {name}. Run the full benchmark.')
            color = ['#263647', '#007965', '#905000', '#60499a'][j]
            dash = ['6 4', 'none', '2 3', '9 3 2 3'][j]
            x = 24+j*190
            text(x+39, 68, name)
            pts = ' '.join(f'{95+650*i/(len(labels)-1)},{ypos(values[l])}'
                           for i, l in enumerate(labels))
            parts.append(f'<g fill="none" stroke="{color}" stroke-width="3" stroke-dasharray="{dash}">'
                         f'<path d="M{x} 63h34"/><polyline points="{pts}"/></g>')
    text(24, 411, note, 14)
    file.write_text('\n'.join(parts + ['</g></svg>']), encoding='utf-8')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('cpu', type=Path, help='CPU results directory containing summary.csv')
    parser.add_argument('gpu', type=Path, help='GPU results directory containing medians.csv and hybrid.sqlite')
    parser.add_argument('--out', type=Path, default=Path('out/figures'))
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    cpu, gpu = args.cpu/'summary.csv', args.gpu/'medians.csv'
    workers = [1, 2, 4, 8, 16, 32]
    chart(args.out/'figure1.svg', 'CPU speedup (×) vs. workers at 128³', workers,
          [('Ideal', {p: p for p in workers}),
           ('Measured', series(cpu, 'threaded', 'total_speedup', grid=128))],
          [0, 8, 16, 24, 32], note='Workers (doubling scale)  ·  Baseline: serial CPU  ·  Median of three trials')
    chart(args.out/'figure2.svg', 'Total runtime (ms, log scale) vs. grid edge', [64, 128, 192, 256],
          [('Serial CPU', series(gpu, 'cpu', 'total_ms')),
           ('32 CPU workers', series(cpu, 'threaded', 'total_ms', threads=32)),
           ('GPU', series(gpu, 'gpu', 'total_ms')),
           ('Hybrid', series(gpu, 'hybrid', 'total_ms'))],
          [50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 30000], True,
          note='Grid edge (cells)  ·  1,000 steps  ·  CPU worker series measured in a separate job')
    bars, overlap = phases(args.gpu/'hybrid.sqlite')
    chart(args.out/'figure3.svg', 'Hybrid activity at 128³ over 1,000 steps', [], [], [], bars=bars,
          note=f'CPU stencil and GPU kernels overlap for {overlap:.2f} ms. Durations are not additive.')


if __name__ == '__main__':
    main()
