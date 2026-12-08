#!/usr/bin/env python3
"""Rebuild canonical sitemap and machine catalog after editing HTML metadata."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse, unquote
import json
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://quietbytesilence.github.io/'


class Head(HTMLParser):
    def __init__(self):
        super().__init__()
        self.in_head = self.in_title = self.in_schema = False
        self.title = self.description = self.canonical = self.robots = ''
        self.schema_text = ''
        self.schemas = []

    def handle_starttag(self, tag, attributes):
        a = dict(attributes)
        if tag == 'head':
            self.in_head = True
        if not self.in_head:
            return
        if tag == 'title':
            self.in_title = True
        if tag == 'meta':
            if a.get('name', '').lower() == 'description':
                self.description = a.get('content', '')
            if a.get('name', '').lower() == 'robots':
                self.robots = a.get('content', '')
        if tag == 'link' and 'canonical' in a.get('rel', '').split():
            self.canonical = a.get('href', '')
        if tag == 'script' and a.get('type') == 'application/ld+json':
            self.in_schema = True
            self.schema_text = ''

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self.in_schema:
            self.schema_text += data

    def handle_endtag(self, tag):
        if tag == 'title':
            self.in_title = False
        if tag == 'script' and self.in_schema:
            self.schemas.append(json.loads(self.schema_text))
            self.in_schema = False
        if tag == 'head':
            self.in_head = False


def main():
    pages = []
    for path in sorted(ROOT.rglob('*.html')):
        head = Head()
        # All public HTML is deliberately kept below the crawler's resource limit.
        head.feed(path.read_text(encoding='utf-8').split('</head>', 1)[0] + '</head>')
        if not head.canonical or 'noindex' in head.robots.lower():
            continue
        if not head.canonical.startswith(BASE):
            raise ValueError('Unexpected canonical host: ' + str(path))
        local = ROOT / unquote(urlparse(head.canonical).path.lstrip('/'))
        if not local.exists():
            raise ValueError('Canonical target missing: ' + head.canonical)
        entry = {'url': head.canonical, 'path': path.relative_to(ROOT).as_posix(),
                 'title': head.title, 'description': head.description}
        for schema in head.schemas:
            for node in schema.get('@graph', [schema]):
                if node.get('@type') == 'Course' and node.get('hasPart'):
                    entry['lessons'] = node['hasPart']
        pages.append(entry)
    urls = [p['url'] for p in pages]
    if len(urls) != len(set(urls)):
        raise ValueError('Duplicate canonical URL')
    namespace = 'http://www.sitemaps.org/schemas/sitemap/0.9'
    ET.register_namespace('', namespace)
    tag = '{' + namespace + '}'
    sitemap = ET.Element(tag + 'urlset')
    for address in sorted(urls):
        ET.SubElement(ET.SubElement(sitemap, tag + 'url'), tag + 'loc').text = address
    ET.indent(sitemap)
    ET.ElementTree(sitemap).write(ROOT / 'sitemap.xml', encoding='utf-8', xml_declaration=True)
    catalog = {'name': 'Quiet Byte Schola Arcanum', 'url': BASE,
               'profile': BASE + 'avulsos/curriculo.html', 'inLanguage': 'pt-BR', 'pages': pages}
    (ROOT / 'site-index.json').write_text(json.dumps(catalog, ensure_ascii=False, indent=2), encoding='utf-8')
    print(f'Updated sitemap and catalog: {len(pages)} canonical pages')


if __name__ == '__main__':
    main()
