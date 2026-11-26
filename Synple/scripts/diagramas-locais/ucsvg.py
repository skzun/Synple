"""Renderiza em SVG os diagramas de casos de uso gerados por generate-specification.cjs.

Suporta o subconjunto PlantUML usado nessas fontes:
  title ..., actor "Nome" as alias [<<sistema>>], usecase "ID\\nNome" as alias,
  rectangle "Synple" { ... }, pai <|-- filho, ator -- caso, caso -- sistema.
Layout fixo: atores humanos à esquerda (pais acima dos filhos), casos de uso no centro
dentro da fronteira do sistema e sistemas externos à direita. Sem dependências externas.
Uso: python ucsvg.py entrada.puml saida.svg
"""
import re
import sys
from xml.sax.saxutils import escape

FONT = 'DejaVu Sans, Arial, sans-serif'


def tw(text, size=13):
    return len(text) * size * 0.56


def parse(path):
    title, actors, cases, gens, links = '', [], [], [], []
    for raw in open(path, encoding='utf8').read().splitlines():
        line = raw.strip()
        if line.startswith('title '):
            title = line[6:].strip()
            continue
        m = re.match(r'^actor\s+"([^"]+)"\s+as\s+(\S+)(\s+<<sistema>>)?$', line)
        if m:
            actors.append({'alias': m.group(2), 'label': m.group(1), 'system': bool(m.group(3))})
            continue
        m = re.match(r'^usecase\s+"([^"]+)"\s+as\s+(\S+)$', line)
        if m:
            cases.append({'alias': m.group(2), 'lines': m.group(1).split('\\n')})
            continue
        m = re.match(r'^(\S+)\s+<\|--\s+(\S+)$', line)
        if m:
            gens.append((m.group(1), m.group(2)))
            continue
        m = re.match(r'^(\S+)\s+--\s+(\S+)$', line)
        if m:
            links.append((m.group(1), m.group(2)))
    return title, actors, cases, gens, links


def stick(x, y, label, system):
    out = []
    if system:
        w = max(150, tw(label, 12) + 24)
        out.append(f'<rect x="{x - w / 2:.1f}" y="{y - 26}" width="{w:.1f}" height="52" rx="4" fill="#fff" stroke="#334155" stroke-width="1.4"/>')
        out.append(f'<text x="{x}" y="{y - 6}" text-anchor="middle" font-size="11" fill="#475569">«sistema»</text>')
        out.append(f'<text x="{x}" y="{y + 12}" text-anchor="middle" font-size="12">{escape(label)}</text>')
        return out
    out.append(f'<circle cx="{x}" cy="{y - 30}" r="9" fill="#fff" stroke="#334155" stroke-width="1.6"/>')
    out.append(f'<line x1="{x}" y1="{y - 21}" x2="{x}" y2="{y + 4}" stroke="#334155" stroke-width="1.6"/>')
    out.append(f'<line x1="{x - 14}" y1="{y - 12}" x2="{x + 14}" y2="{y - 12}" stroke="#334155" stroke-width="1.6"/>')
    out.append(f'<line x1="{x}" y1="{y + 4}" x2="{x - 11}" y2="{y + 20}" stroke="#334155" stroke-width="1.6"/>')
    out.append(f'<line x1="{x}" y1="{y + 4}" x2="{x + 11}" y2="{y + 20}" stroke="#334155" stroke-width="1.6"/>')
    out.append(f'<text x="{x}" y="{y + 38}" text-anchor="middle" font-size="13" font-weight="600">{escape(label)}</text>')
    return out


def render(src, dst):
    title, actors, cases, gens, links = parse(src)
    humans = [a for a in actors if not a['system']]
    systems = [a for a in actors if a['system']]
    # Pais antes dos filhos, preservando a ordem da fonte.
    parent = {child: par for par, child in gens}
    depth = {}
    def d(alias):
        if alias not in depth:
            depth[alias] = 0 if alias not in parent else d(parent[alias]) + 1
        return depth[alias]
    humans.sort(key=lambda a: (d(a['alias']),))

    case_h, case_gap = 58, 18
    case_w = max(300, max(tw(l, 13) for c in cases for l in c['lines']) + 60)
    top = 80
    body_h = len(cases) * (case_h + case_gap) + 40
    actor_gap = max(130, body_h / max(1, len(humans)))
    height = max(body_h, len(humans) * 150) + top + 60
    left_x = 150 + 30 * max([0] + list(depth.values()))
    box_x = left_x + 170
    case_x = box_x + 40 + case_w / 2
    box_w = case_w + 80
    sys_x = box_x + box_w + 160
    sys_w = max([150] + [tw(a['label'], 12) + 24 for a in systems])
    sys_x = box_x + box_w + 60 + sys_w / 2
    width = (sys_x + sys_w / 2 + 30) if systems else (box_x + box_w + 40)

    pos = {}
    for i, c in enumerate(cases):
        pos[c['alias']] = (case_x, top + 40 + i * (case_h + case_gap) + case_h / 2)
    # Cada ator fica na altura média dos seus casos de uso, com espaçamento mínimo.
    def centroid(alias):
        ys = [pos[b][1] for a, b in links if a == alias and b in pos] + [pos[a][1] for a, b in links if b == alias and a in pos]
        return sum(ys) / len(ys) if ys else top + 60
    wanted = sorted(((centroid(a['alias']), a['alias']) for a in humans))
    placed, last = [], -1e9
    for y, alias in wanted:
        y = max(y, last + 150, top + 50)
        placed.append((alias, y)); last = y
    overflow = last - (top + body_h - 40)
    if overflow > 0:
        placed = [(alias, y - overflow) for alias, y in placed]
    for alias, y in placed:
        pos[alias] = (left_x, y)
    for i, a in enumerate(systems):
        span = body_h / max(1, len(systems))
        pos[a['alias']] = (sys_x, top + 40 + i * span + span / 2)

    svg = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{width:.0f}" height="{height:.0f}" viewBox="0 0 {width:.0f} {height:.0f}" font-family="{FONT}" font-size="13" fill="#0f172a">',
           f'<rect width="100%" height="100%" fill="#fff"/>',
           f'<text x="{width / 2:.0f}" y="36" text-anchor="middle" font-size="17" font-weight="700">{escape(title)}</text>',
           f'<rect x="{box_x}" y="{top}" width="{box_w:.0f}" height="{body_h:.0f}" fill="none" stroke="#334155" stroke-width="1.4"/>',
           f'<text x="{box_x + 12}" y="{top + 22}" font-size="14" font-weight="700">Synple</text>']
    sys_aliases = {a['alias'] for a in systems}
    # Associações (desenhadas antes das formas).
    for a, b in links:
        if a not in pos or b not in pos:
            continue
        (x1, y1), (x2, y2) = pos[a], pos[b]
        if a in sys_aliases or b in sys_aliases:
            cx, cy = (x1, y1) if a not in sys_aliases else (x2, y2)
            sx, sy = (x2, y2) if a not in sys_aliases else (x1, y1)
            svg.append(f'<line x1="{cx + case_w / 2:.1f}" y1="{cy:.1f}" x2="{sx - sys_w / 2:.1f}" y2="{sy:.1f}" stroke="#64748b" stroke-width="1.2"/>')
        else:
            svg.append(f'<line x1="{x1 + 18:.1f}" y1="{y1 - 12:.1f}" x2="{x2 - case_w / 2:.1f}" y2="{y2:.1f}" stroke="#64748b" stroke-width="1.2"/>')
    # Generalizações: curva à esquerda, triângulo vazio no ator pai.
    for k, (par, child) in enumerate(gens):
        (px, py), (cx, cy) = pos[par], pos[child]
        off = 70 + 18 * k
        svg.append(f'<path d="M {cx - 16} {cy - 30} C {cx - off} {cy - 30}, {px - off} {py + 10}, {px - 22} {py + 4}" fill="none" stroke="#334155" stroke-width="1.3"/>')
        svg.append(f'<polygon points="{px - 13},{py + 2} {px - 27},{py - 5} {px - 26},{py + 11}" fill="#fff" stroke="#334155" stroke-width="1.3"/>')
    for c in cases:
        x, y = pos[c['alias']]
        svg.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{case_w / 2:.1f}" ry="{case_h / 2}" fill="#f8fafc" stroke="#334155" stroke-width="1.3"/>')
        first, rest = c['lines'][0], c['lines'][1:]
        svg.append(f'<text x="{x:.1f}" y="{y - 4:.1f}" text-anchor="middle" font-size="12" font-weight="700" fill="#334155">{escape(first)}</text>')
        for j, l in enumerate(rest):
            svg.append(f'<text x="{x:.1f}" y="{y + 13 + 15 * j:.1f}" text-anchor="middle" font-size="13">{escape(l)}</text>')
    for a in actors:
        x, y = pos[a['alias']]
        svg.extend(stick(x, y, a['label'], a['system']))
    svg.append('</svg>')
    open(dst, 'w', encoding='utf8').write('\n'.join(svg) + '\n')


if __name__ == '__main__':
    render(sys.argv[1], sys.argv[2])
