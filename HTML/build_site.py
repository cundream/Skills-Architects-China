"""Generate the static Mainland architecture reading site."""

import argparse
from collections import Counter, defaultdict
from datetime import date
from html import escape
import json
from pathlib import Path, PurePosixPath

from catalogue import load_catalogue
from relationships import diagram_assets, diagram_sources, edge_label, load_relationships


ROOT = Path(__file__).resolve().parent
ASSETS = ("site.css", "search.mjs", "sources.mjs", "progress.mjs", "study.mjs", "atlas.mjs")
MANIFEST = ".atlas-output.json"
RELATIONSHIPS_ROUTE = "reference/relationships/"
SITE_NAME = "建筑实务图册"
COVERAGE = {"lesson": "可读课程", "reading": "延伸阅读", "planned": "待编写"}
SOURCE_TYPES = {
    "skill": "实务导读", "digest": "资料摘要", "atlas": "图集", "template": "模板",
    "official-standard": "官方标准", "official-guidance": "官方指引", "official-regulation": "法律与规章",
}


def link(url, label, attrs=""):
    return f'<a href="{escape(url)}"{attrs}>{escape(label)}</a>'


def text_list(items):
    return '<ul>' + ''.join(f'<li>{escape(item)}</li>' for item in items) + '</ul>'


def field_list(fields):
    return '<dl class="fields">' + ''.join(
        f'<div><dt>{escape(label)}</dt><dd>{escape(value)}</dd></div>' for label, value in fields if value
    ) + '</dl>'


def json_text(value):
    return json.dumps(value, ensure_ascii=False, indent=2) + '\n'


def context(topic="", stage="", coverage=""):
    return {"topic": topic, "stage": stage, "coverage": coverage}


def search_record(kind, title, url, contexts, *, aliases=(), summary=""):
    unique = {tuple(item.values()): item for item in contexts}
    return dict(kind=kind, title=title, url=url, aliases=list(aliases),
                summary=summary, contexts=list(unique.values()))


class Site:
    def __init__(self, catalogue, relationships):
        self.groups = {item["id"]: item for item in catalogue["groups"]}
        self.topics = {item["id"]: item for item in catalogue["topics"]}
        self.stages = {item["id"]: item for item in catalogue["stages"]}
        self.lessons = {item["id"]: item for item in catalogue["lessons"]}
        self.first_lesson = self.lessons.get('red-lines-and-indicators') or next(iter(self.lessons.values()), None)
        self.sources = {item["id"]: item for item in catalogue["public_sources"]
                        if item["id"] in catalogue["source_dependents"]}
        self.terms = catalogue["terms"]
        self.questions = catalogue["questions"]
        self.atlas = catalogue["atlas"]
        self.relationships = relationships
        self.practised_lessons = {item["lesson_id"] for item in self.questions}
        self.topic_stages = defaultdict(set)
        for stage in self.stages.values():
            for topic_id in stage["topic_ids"]:
                self.topic_stages[topic_id].add(stage["id"])
        for lesson in self.lessons.values():
            for topic_id in self.lesson_topics(lesson):
                self.topic_stages[topic_id].update(lesson["stage_ids"])

    @staticmethod
    def lesson_topics(lesson):
        return [lesson["primary_topic_id"], *lesson.get("related_topic_ids", [])]

    @staticmethod
    def group_url(identifier):
        return f"topics/{identifier}/"

    @staticmethod
    def topic_url(topic):
        return f'topics/{topic["group_id"]}/{topic["id"]}/'

    @staticmethod
    def stage_url(identifier):
        return f"stages/{identifier}/"

    @staticmethod
    def lesson_url(identifier):
        return f"lessons/{identifier}/"

    @staticmethod
    def source_url(identifier):
        return f"reference/sources/{identifier}/"

    @staticmethod
    def atlas_url(identifier):
        return f"explore/{identifier}/"

    def topic_contexts(self, topic):
        identifier = topic["id"]
        return [context(identifier, stage_id, topic["coverage"])
                for stage_id in sorted(self.topic_stages[identifier]) or [""]]

    def lesson_contexts(self, lesson):
        return [context(topic_id, stage_id, "lesson") for topic_id in self.lesson_topics(lesson)
                for stage_id in lesson["stage_ids"]]

    def stage_contexts(self, stage_id):
        return [context(topic["id"], stage_id, topic["coverage"]) for topic in self.topics.values()
                if stage_id in self.topic_stages[topic["id"]]]

    def search_index(self):
        source_contexts = defaultdict(list)
        records = []
        for lesson in self.lessons.values():
            contexts = self.lesson_contexts(lesson)
            records.append(search_record("lesson", lesson["title"], self.lesson_url(lesson["id"]),
                                         contexts, aliases=lesson.get("aliases", []), summary=lesson["objective"]))
            for citation in lesson["citations"]:
                source_contexts[citation["source_id"]].extend(contexts)
        for question in self.questions:
            for citation in question["citations"]:
                source_contexts[citation["source_id"]].extend(self.lesson_contexts(self.lessons[question["lesson_id"]]))
        for topic in self.topics.values():
            contexts = self.topic_contexts(topic)
            records.append(search_record("topic", topic["title"], self.topic_url(topic), contexts,
                                         aliases=topic.get("aliases", []), summary=topic["overview"]))
            for citation in topic.get("citations", []):
                source_contexts[citation["source_id"]].extend(contexts)
        for stage in self.stages.values():
            for citation in stage["citations"]:
                source_contexts[citation["source_id"]].extend(self.stage_contexts(stage["id"]))
        for view in self.atlas:
            for node in view["nodes"]:
                linked_topic = self.topics[node["topic_id"]]
                contexts = self.topic_contexts(linked_topic)
                if "stage_id" in node:
                    contexts = [context(linked_topic["id"], node["stage_id"], linked_topic["coverage"])]
                for citation in node["citations"]:
                    source_contexts[citation["source_id"]].extend(contexts)
        for term in self.terms:
            contexts = [entry for citation in term["citations"]
                        for entry in source_contexts[citation["source_id"]]]
            records.append(search_record("term", term["title"], f'reference/#{term["id"]}', contexts,
                                         aliases=term.get("aliases", []), summary=term["definition"]))
        for source in self.sources.values():
            records.append(search_record("source", source["title"], self.source_url(source["id"]),
                                         source_contexts[source["id"]], aliases=[source["issuer"], source["edition"],
                                         *source.get("aliases", [])], summary=source["scope"]))
        return records

    def page(self, route, title, current, body, crumbs=(), *, study=False, atlas=False):
        base = root_url(route)
        nav = [('topics/', '按主题'), ('stages/', '按项目阶段'), ('reference/', '术语与资料')]
        if self.atlas:
            nav.insert(2, ('explore/', '图解'))
        if self.questions:
            nav.extend([('practice/', '练习'), ('revision/', '我的复习')])
        optional_scripts = ''.join(f'<script type="module" src="{base}assets/{name}.mjs"></script>'
                                   for name, enabled in [('study', study), ('atlas', atlas)] if enabled)
        nav_links = ''.join(link(base + path, label, ' aria-current="page"' if current == path else '')
                            for path, label in nav)
        trail = ''
        if current or crumbs:
            crumb_links = ''.join(f'<li>{link(base + path, label)}</li>' for path, label in [('', '首页'), *crumbs])
            trail = f'<nav class="breadcrumbs" aria-label="当前位置"><ol>{crumb_links}<li aria-current="page">{escape(title)}</li></ol></nav>'
        return f'''<!doctype html>
<html lang="zh-Hans"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(title)} · {SITE_NAME}</title><link rel="stylesheet" href="{base}assets/site.css">
<script type="module" src="{base}assets/search.mjs"></script><script type="module" src="{base}assets/sources.mjs"></script>{optional_scripts}</head>
<body><a class="skip" href="#main">跳到正文</a>
<header class="site-header"><div class="wrap header-inner">
{link(base, SITE_NAME, ' class="brand"')}
<nav class="top-nav" aria-label="主要导航">{nav_links}</nav>
<form class="quick-search" action="{base}reference/" method="get" role="search" aria-label="全站搜索">
<input type="search" name="q" aria-label="术语或规范编号" placeholder="搜术语或规范"><button type="submit">搜索</button></form>
</div></header>
<main class="wrap main" id="main">{trail}{body}</main>
<footer class="site-footer"><div class="wrap"><span>{SITE_NAME}</span><span>中国内地建筑实务 · 学习预览</span></div></footer>
<dialog class="source-panel" aria-labelledby="source-panel-heading" data-source-panel>
<div class="panel-head"><h2 id="source-panel-heading">资料详情</h2><form method="dialog"><button autofocus>关闭</button></form></div>
<div data-source-body></div></dialog>
</body></html>'''

    def citations(self, citations, base):
        if not citations:
            return ''
        links = []
        for citation in citations:
            source_id = citation["source_id"]
            locator = escape(citation["locator"])
            source = self.sources[source_id]
            attrs = f' data-source-id="{source_id}" data-locator="{locator}"'
            anchor = link(base + self.source_url(source_id), source["title"], attrs)
            links.append(f'<li>{anchor}<span>{locator}</span></li>')
        return '<ul class="citations">' + ''.join(links) + '</ul>'

    def lesson_links(self, lessons, base):
        return ''.join(f'''<article class="lesson-link"><h3>{link(base + self.lesson_url(item['id']), item['title'])}</h3>
<p>{escape(item['objective'])}</p></article>''' for item in lessons)

    def practice_link(self, base, scope, identifier, label, lessons):
        if any(lesson['id'] in self.practised_lessons for lesson in lessons):
            return link(f'{base}practice/?{scope}={identifier}', label, ' class="button"')
        return ''

    def filters(self, *, reference=False):
        def select(name, label, options):
            choices = ''.join(f'<option value="{escape(key)}">{escape(value)}</option>' for key, value in options)
            return f'<label><span>{label}</span><select name="{name}"><option value="">全部</option>{choices}</select></label>'

        selections = f'''{select('topic', '主题', ((item['id'], item['title']) for item in self.topics.values()))}
{select('stage', '项目阶段', ((item['id'], item['title']) for item in self.stages.values()))}
{select('coverage', '学习内容', COVERAGE.items())}'''
        clear = link('./', '清除条件', ' data-clear-filters')
        if reference:
            return f'''<form class="reference-search" method="get" action="./" data-reference-filters hidden>
<div class="reference-query"><label><span>搜索词</span><input type="search" name="q" placeholder="例如 计容、GB 55037"></label>
<button class="button" type="submit">搜索</button></div>
<div class="reference-refine"><details class="reference-options"><summary>筛选</summary><div class="filters">{selections}
<div class="filter-actions"><button class="button" type="submit">应用筛选</button></div></div></details>{clear}</div></form>'''
        return f'''<form class="filters" method="get" action="./" data-list-filters hidden>
{selections}
<div class="filter-actions"><button class="button" type="submit">筛选</button>
{clear}</div></form>'''

    def home(self):
        lessons = self.lesson_links(self.lessons.values(), './')
        first_lesson = self.first_lesson
        if first_lesson:
            start = link('./' + self.lesson_url(first_lesson['id']), f'第一课 · {first_lesson["title"]}', ' class="button"')
        else:
            start = link('./stages/scheme/', '第一次了解建筑项目', ' class="button"')
        revision = '''<section class="study-return" data-home-revision hidden>
<h2>继续学习</h2><div class="study-actions" data-home-links></div></section>''' if self.questions else ''
        body = f'''<section class="hero" aria-labelledby="home-heading">
<div class="hero-copy"><p class="kicker">中国内地建筑实务</p><h1 id="home-heading">看懂一栋楼，<br>从图纸到交付。</h1>
<p>从地块指标、建筑规范到竣工移交。用简明解释、虚构案例和可查的资料，了解建筑项目怎样推进。</p>
{start}</div>
<figure class="drawing" aria-label="示意图。地块内的建筑由多层楼面组成。">
<div class="drawing-sheet" aria-hidden="true"><div class="lot"></div><div class="building-model">
<i class="floor floor-a"></i><i class="floor floor-b"></i><i class="floor floor-c"></i><i class="floor floor-d"></i></div>
<span class="drawing-label label-lot">用地红线</span><span class="drawing-label label-block">建筑体量</span></div>
<figcaption>地块与建筑体量示意</figcaption></figure></section>
<section aria-labelledby="start-heading"><h2 id="start-heading">选择学习路径</h2><div class="home-routes">
<article class="route-card"><span class="route-icon topic-icon" aria-hidden="true"></span><div><h3>{link('./topics/', '按主题')}</h3>
<p>按六个主题组查看 {len(self.topics)} 个建筑实务问题。</p></div></article>
<article class="route-card"><span class="route-icon stage-icon" aria-hidden="true"></span><div><h3>{link('./stages/', '按项目阶段')}</h3>
<p>沿着五个阶段，了解每一步的决定、参与者和资料。</p></div></article></div></section>
{revision}
<section class="home-lessons" aria-labelledby="lesson-heading"><h2 id="lesson-heading">已发布课程</h2><div class="lesson-grid">{lessons}</div></section>'''
        return self.page('', '首页', '', body, study=bool(self.questions))

    def topics_page(self):
        cards = []
        for identifier, group in self.groups.items():
            topics = [item for item in self.topics.values() if item["group_id"] == identifier]
            counts = Counter(item["coverage"] for item in topics)
            detail = ' · '.join(f'{counts[key]} {label}' for key, label in COVERAGE.items() if counts[key])
            contexts = [entry for item in topics for entry in self.topic_contexts(item)]
            cards.append(f'''<article class="catalogue-card" {filter_item(contexts)}>
<h2>{link('../' + self.group_url(identifier), group['title'], ' data-carry-filters')}</h2>
<p>{escape(detail)}</p></article>''')
        body = f'''<h1>按主题</h1><p class="intro">从已经想到的问题或熟悉的术语开始。</p>{self.filters()}
<p class="results-status" data-list-status role="status" hidden></p><div class="catalogue-grid">{''.join(cards)}</div>'''
        return self.page('topics/', '按主题', 'topics/', body)

    def group_page(self, group):
        route = self.group_url(group['id'])
        rows = []
        for topic in self.topics.values():
            if topic['group_id'] != group['id']:
                continue
            rows.append(f'''<article class="index-row" {filter_item(self.topic_contexts(topic))}>
<div><h2>{link(root_url(route) + self.topic_url(topic), topic['title'])}</h2><p>{escape(topic['question'])}</p></div>
{coverage_badge(topic['coverage'])}</article>''')
        body = f'''<h1>{escape(group['title'])}</h1>{self.filters()}
<p class="results-status" data-list-status role="status" hidden></p><div class="index-list">{''.join(rows)}</div>'''
        return self.page(route, group['title'], 'topics/', body, [('topics/', '按主题')])

    def topic_page(self, topic):
        route = self.topic_url(topic)
        base = root_url(route)
        primary = [item for item in self.lessons.values() if item['primary_topic_id'] == topic['id']]
        related = [item for item in self.lessons.values() if topic['id'] in item.get('related_topic_ids', [])]
        lessons = self.lesson_links(primary + related, base)
        practice = self.practice_link(base, 'topic', topic['id'], '练习本主题', primary + related)
        reading = self.citations(topic.get('citations', []), base)
        fallback = ''
        if topic['coverage'] == 'planned':
            nearby = self.topics[topic['related_taught_topic_id']]
            fallback = f'<p>可以先读相关主题 {link(base + self.topic_url(nearby), nearby["title"])}。</p>'
        related_links = ''.join(f'<li>{link(base + self.topic_url(self.topics[key]), self.topics[key]["title"])}</li>'
                                for key in topic.get('related_topic_ids', []))
        body = f'''{coverage_badge(topic['coverage'])}<h1>{escape(topic['title'])}</h1><p class="intro">{escape(topic['question'])}</p>
<div class="reading"><p>{escape(topic['overview'])}</p>{fallback}
{f'<section><h2>可读课程</h2>{lessons}</section>' if lessons else ''}
{f'<div class="study-actions">{practice}</div>' if practice else ''}
{f'<section><h2>延伸阅读</h2>{reading}</section>' if reading else ''}
{f'<section><h2>相关主题</h2><ul>{related_links}</ul></section>' if related_links else ''}</div>'''
        group = self.groups[topic['group_id']]
        return self.page(route, topic['title'], 'topics/', body, [('topics/', '按主题'), (self.group_url(group['id']), group['title'])])

    def stages_page(self):
        rows = []
        for number, stage in enumerate(self.stages.values(), 1):
            rows.append(f'''<article class="stage-row" {filter_item(self.stage_contexts(stage['id']))}>
<span class="stage-number" aria-hidden="true">{number:02}</span><div>
<h2>{link('../' + self.stage_url(stage['id']), stage['title'])}</h2><p>{escape(stage['overview'])}</p></div></article>''')
        body = f'''<h1>按项目阶段</h1><p class="intro">顺着典型项目流程，看看每一阶段要决定什么、查哪些资料。</p>
{self.filters()}<p class="results-status" data-list-status role="status" hidden></p><div class="stage-list">{''.join(rows)}</div>'''
        return self.page('stages/', '按项目阶段', 'stages/', body)

    def stage_page(self, stage):
        route = self.stage_url(stage['id'])
        base = root_url(route)
        facts = ''.join(f'<div><h3>{label}</h3>{text_list(stage[key])}</div>' for key, label in
                        [('people', '参与者'), ('evidence', '资料与记录'), ('dependencies', '前置条件')])
        stage_lessons = [item for item in self.lessons.values() if stage['id'] in item['stage_ids']]
        lessons = self.lesson_links(stage_lessons, base)
        practice = self.practice_link(base, 'stage', stage['id'], '练习本阶段', stage_lessons)
        topics = ''.join(f'<li>{link(base + self.topic_url(self.topics[key]), self.topics[key]["title"])}</li>'
                         for key in stage['topic_ids'])
        body = f'''<h1>{escape(stage['title'])}</h1><p class="intro">{escape(stage['overview'])}</p>
<section><h2>这一阶段要确认什么</h2><div class="stage-facts">{facts}</div><p class="callout">{escape(stage['next_step'])}</p></section>
{f'<section><h2>可读课程</h2><div class="lesson-grid">{lessons}</div></section>' if lessons else ''}
{f'<div class="study-actions">{practice}</div>' if practice else ''}
<section class="reading"><h2>相关主题</h2><ul>{topics}</ul><h2>阶段资料</h2>{self.citations(stage['citations'], base)}</section>'''
        return self.page(route, stage['title'], 'stages/', body, [('stages/', '按项目阶段')])

    def lesson_page(self, lesson):
        route = self.lesson_url(lesson['id'])
        base = root_url(route)
        case = lesson['case_context']
        example = lesson['example']
        columns = ''.join(f'<th scope="col">{escape(item)}</th>' for item in example['columns'])
        rows = ''.join('<tr>' + ''.join(f'<td>{escape(cell)}</td>' for cell in row) + '</tr>' for row in example['rows'])
        primary = self.topics[lesson['primary_topic_id']]
        stage_links = ' · '.join(link(base + self.stage_url(key), self.stages[key]['title']) for key in lesson['stage_ids'])
        topic_links = ' · '.join(link(base + self.topic_url(self.topics[key]), self.topics[key]['title'])
                                 for key in self.lesson_topics(lesson))
        practice = self.practice_link(base, 'lesson', lesson['id'], '练习本课', [lesson])
        recall_action = f'<div class="study-actions">{practice}</div>' if practice else ''
        diagrams = ' · '.join(
            link(base + RELATIONSHIPS_ROUTE + '#' + diagram['id'], diagram['title'])
            for diagram in self.relationships['diagrams'] if lesson['id'] in diagram['lessons']
        )
        relationship_links = f'<p class="relationship-links">法规与标准关系 · {diagrams}</p>' if diagrams else ''
        controls = f'''<div class="study-actions" data-lesson="{lesson['id']}">
{practice}<button type="button" class="secondary-button" data-bookmark aria-pressed="false" hidden>收藏课程</button>
<button type="button" class="secondary-button" data-studied hidden>标记为已学</button></div>
<p class="storage-notice" data-storage-notice role="status" hidden></p>''' if self.questions else ''
        body = f'''<article class="reading lesson"><h1>{escape(lesson['title'])}</h1><p class="intro">{escape(lesson['objective'])}</p>
<p class="lesson-nav">{stage_links} <span aria-hidden="true">/</span> {link(base + self.topic_url(primary), primary['title'])}</p>
{controls}
<section><h2>怎么理解</h2><p>{escape(lesson['explanation'])}</p>
<aside class="callout"><h3>常见误解</h3><p>{escape(lesson['misconception'])}</p></aside></section>
<section><h2>{escape(example['title'])}</h2><p>{escape(example['note'])}</p>
{field_list([('地点', case['city_district']), ('项目阶段', case['stage']), ('用途与规模', case['use_scale'])])}
<div class="case-evidence"><div><h3>已知资料</h3>{text_list(case['available_evidence'])}</div>
<div><h3>还需核对</h3>{text_list(case['missing_evidence'])}</div></div>
<div class="table-wrap" tabindex="0" role="region" aria-label="示例资料表"><table><thead><tr>{columns}</tr></thead><tbody>{rows}</tbody></table></div>
<p class="takeaway">{escape(example['takeaway'])}</p></section>
<section class="recall"><h2>回想一下</h2><p>{escape(lesson['recall_prompt'])}</p>{recall_action}</section>
<section><h2>资料与出处</h2>{self.citations(lesson['citations'], base)}{relationship_links}</section>
<section><h2>相关主题</h2><p>{topic_links}</p></section></article>'''
        return self.page(route, lesson['title'], '', body, [('topics/', '按主题'), (self.topic_url(primary), primary['title'])],
                         study=bool(self.questions))

    def study_page(self, route, title, intro, mount):
        body = f'''<div class="reading"><h1>{title}</h1><p class="intro">{intro}</p>
<p class="storage-notice" data-storage-notice role="status" hidden></p>
<div class="study-workspace" {mount} hidden><p role="status">正在载入…</p></div>
<noscript><p>启用 JavaScript 后可使用{title}。{link('../topics/', '按主题阅读')}。</p></noscript></div>'''
        return self.page(route, title, route, body, study=True)

    def study_data(self):
        questions = []
        for question in self.questions:
            item = {key: question[key] for key in ('id', 'lesson_id', 'revision', 'kind', 'prompt', 'feedback')}
            if question['kind'] == 'scenario':
                item['choices'] = [{key: choice[key] for key in ('id', 'label', 'reason')} for choice in question['choices']]
                item['correct_choice_id'] = question['correct_choice_id']
            item['citations'] = [dict(citation, title=self.sources[citation['source_id']]['title'],
                                     url=self.source_url(citation['source_id'])) for citation in question['citations']]
            questions.append(item)
        lessons = [dict(id=lesson['id'], title=lesson['title'], url=self.lesson_url(lesson['id']),
                        topics=self.lesson_topics(lesson), stages=lesson['stage_ids'])
                   for lesson in self.lessons.values()]
        return dict(questions=questions, lessons=lessons,
                    topics={key: item['title'] for key, item in self.topics.items()},
                    stages={key: item['title'] for key, item in self.stages.items()})

    def reference_page(self):
        route = 'reference/'
        base = root_url(route)
        terms = ''.join(f'''<article class="term" id="{item['id']}"><h3>{escape(item['title'])}</h3>
<p>{escape(item['definition'])}</p>{self.citations(item['citations'], base)}</article>''' for item in self.terms)
        rows = ''.join(f'''<li>{link(base + self.source_url(item['id']), item['title'])}
<span>{SOURCE_TYPES[item['type']]} · {escape(item['issuer'])}</span></li>''' for item in self.sources.values())
        body = f'''<h1>术语与资料</h1><p class="intro">查找术语、规范编号、发布机构或相关课程。</p>
{self.filters(reference=True)}<noscript><p>可在下方浏览术语和资料。启用 JavaScript 可使用搜索与筛选。</p></noscript>
<p class="results-status" data-search-status role="status" hidden></p><div data-search-results hidden></div>
<div class="reference-jump"><a href="#glossary">浏览术语</a><a href="#sources">浏览资料</a>
{link(base + RELATIONSHIPS_ROUTE, self.relationships['title'])}</div>
<div class="reference-columns"><section id="glossary"><h2>术语表</h2>{terms}</section>
<section id="sources"><h2>资料目录</h2><ul class="citations">{rows}</ul></section></div>'''
        return self.page(route, '术语与资料', route, body)

    def relationship_section(self, diagram, base):
        key = diagram['id']
        source_ids = diagram_sources(diagram)
        source_numbers = {source_id: index for index, source_id in enumerate(source_ids, 1)}
        sources = self.relationships['sources']
        source_rows = []
        for source_id, index in source_numbers.items():
            source = sources[source_id]
            effective = f"（{date_label(source['effective_on'])}起施行）" if 'effective_on' in source else ''
            source_rows.append(f'<li id="{key}-source-{index}">{link(source["url"], source["title"])}{effective}</li>')

        nodes = {node['id']: node['label'] for node in diagram['data']['nodes']}
        edge_rows = []
        for edge in diagram['data']['edges']:
            label = edge_label(edge, self.relationships['relations'])
            evidence = ' '.join(
                link(f'#{key}-source-{source_numbers[source_id]}', str(source_numbers[source_id]),
                     f' aria-label="{escape(sources[source_id]["title"])}"')
                for source_id in edge['sources']
            )
            edge_rows.append(
                f'<li><strong>{escape(nodes[edge["from"]])}</strong>'
                f'<span> — {escape(label)} — </span><strong>{escape(nodes[edge["to"]])}</strong>'
                f' <span class="relationship-evidence">{evidence}</span></li>'
            )
        notes = ''.join(f'<p class="relationship-note">{escape(note)}</p>' for note in diagram['notes'])
        alt = escape(diagram['accessibility'])
        title = escape(diagram['title'])
        return f'''<section class="relationship-diagram" id="{key}" aria-labelledby="{key}-title">
<h2 id="{key}-title">{title}</h2><p>{escape(diagram['description'])}</p>
{notes}
<p class="relationship-links">{link(f'#{key}-text', '查看关系条目')}</p>
<figure><div class="relationship-visual" role="region" tabindex="0" aria-label="{title}关系图，可横向滚动">
<img src="{base}assets/relationships/{key}.svg" alt="{alt}"></div></figure>
<h3 id="{key}-text">关系条目</h3><ul class="relationship-edges">{''.join(edge_rows)}</ul>
<h3>官方来源</h3><ol class="relationship-sources">{''.join(source_rows)}</ol></section>'''

    def relationships_page(self):
        route = RELATIONSHIPS_ROUTE
        spec = self.relationships
        title = escape(spec['title'])
        links = ''.join(f'<li>{link("#" + diagram["id"], diagram["title"])}</li>'
                        for diagram in spec['diagrams'])
        sections = '\n'.join(self.relationship_section(diagram, root_url(route)) for diagram in spec['diagrams'])
        checked = spec['reviewed_on']
        body = f'''<h1>{title}</h1><p class="intro">{escape(spec['description'])}</p>
<p class="relationship-date">资料复核 <time datetime="{checked}">{date_label(checked)}</time></p>
<nav aria-label="关系图目录"><ul class="relationship-index">{links}</ul></nav>
{sections}'''
        return self.page(route, spec['title'], 'reference/', body, [('reference/', '术语与资料')])

    def source_page(self, source):
        route = self.source_url(source['id'])
        base = root_url(route)
        fields = [('发布机构', source['issuer']), ('类型', SOURCE_TYPES[source['type']]), ('版次', source['edition']),
                  ('适用地域', source['jurisdiction']), ('定位', source['locator']), ('内容范围', source['scope']),
                  ('适用说明', source['applicability_notes']), ('内容复核日期', source['reviewed_on']),
                  ('官方链接核对日期', source.get('checked_on'))]
        official = ''
        if source.get('official_url'):
            official_link = link(source['official_url'], '查看官方发布', ' class="button"')
            official = f'<p>{official_link}</p>'
        related = self.lesson_links((lesson for lesson in self.lessons.values()
                                     if any(item['source_id'] == source['id'] for item in lesson['citations'])), base)
        lessons = f'<section><h2>引用本资料的课程</h2>{related}</section>' if related else ''
        body = f'''<article class="reading"><h1>{escape(source['title'])}</h1>{field_list(fields)}{official}{lessons}</article>'''
        return self.page(route, source['title'], 'reference/', body, [('reference/', '术语与资料')])

    def atlas_index(self):
        cards = ''.join(f'''<article class="atlas-index-card atlas-index-{view['id']}">
<div class="atlas-index-mark" aria-hidden="true"></div><div><h2>{link('../' + self.atlas_url(view['id']), view['title'])}</h2>
<p>{escape(view['summary'])}</p></div></article>''' for view in self.atlas)
        body = f'''<h1>图解</h1><p class="intro">用示意图或文字索引理解面积、文件和项目流程。</p>
<div class="atlas-index">{cards}</div>'''
        return self.page('explore/', '图解', 'explore/', body)

    def atlas_detail(self, node, base):
        topic = self.topics[node['topic_id']]
        next_links = [link(base + self.topic_url(topic), topic['title'])]
        if 'lesson_id' in node:
            lesson = self.lessons[node['lesson_id']]
            next_links.append(link(base + self.lesson_url(lesson['id']), lesson['title']))
        if 'stage_id' in node:
            stage = self.stages[node['stage_id']]
            next_links.append(link(base + self.stage_url(stage['id']), stage['title'] + '阶段页'))
        evidence = self.stages[node['stage_id']] if 'stage_id' in node else node
        details = ''
        if 'next_step' in evidence:
            fields = [('参与者', '、'.join(evidence['people'])), ('资料与记录', '、'.join(evidence['evidence'])),
                      ('下一步', evidence['next_step'])]
            if evidence.get('dependencies'):
                fields.insert(2, ('前置条件', ' '.join(evidence['dependencies'])))
            details = field_list(fields)
        construction_detail = ''
        if node.get('detail_example'):
            construction_detail = '''<figure class="atlas-roof-example" aria-label="屋面与女儿墙交接示意，防水层沿墙脚上翻。">
<div class="atlas-roof-section" aria-hidden="true"><i></i><b></b><span>防水层转折</span></div>
<figcaption>屋面女儿墙节点示意，未标注构造尺寸。</figcaption></figure>'''
        return f'''<article class="atlas-detail" id="{node['id']}" data-atlas-detail>
<h3 tabindex="-1">{escape(node['title'])}</h3><p>{escape(node['summary'])}</p>{construction_detail}{details}
{self.citations(node['citations'], base)}<ul class="atlas-next-links">{''.join(f'<li>{item}</li>' for item in next_links)}</ul></article>'''

    def atlas_page(self, view):
        route = self.atlas_url(view['id'])
        base = root_url(route)
        nodes = {node['id']: node for node in view['nodes']}
        navigation = []
        for key, node in nodes.items():
            entry = link('#' + key, node['title'], f' data-atlas-select="{key}"')
            navigation.append(f'<li>{entry}</li>')
        details = ''.join(self.atlas_detail(node, base) for node in nodes.values())
        comparison, metrics = '', ''
        if 'presets' in view:
            comparison, metrics = atlas_presets(view)
            visual = f'''<div class="atlas-plot" aria-label="虚构地块示意">
<div class="atlas-land" aria-hidden="true"></div><div class="atlas-footprint" aria-hidden="true"></div>
<div class="atlas-floors" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
<div class="atlas-green" aria-hidden="true"></div>
{''.join(atlas_button(node) for node in nodes.values())}</div>'''
        else:
            lanes = []
            for group in view['groups']:
                buttons = ''.join(f'<li>{atlas_button(nodes[key])}</li>' for key in group['node_ids'])
                lanes.append(f'<section class="atlas-lane"><h3>{escape(group["title"])}</h3><ol>{buttons}</ol></section>')
            visual = f'<div class="atlas-lanes">{"".join(lanes)}</div>'
        relationships = (f'<p class="relationship-links">{link(base + RELATIONSHIPS_ROUTE, self.relationships["title"])}</p>\n'
                         if view['id'] == 'reading-standards' else '')
        body = f'''<h1>{escape(view['title'])}</h1><p class="intro">{escape(view['summary'])}</p>
{relationships}<div class="atlas-view atlas-{view['id']}" data-atlas>
<p class="atlas-note">{escape(view['note'])}</p>
<div class="atlas-layout"><section class="atlas-visual" data-atlas-board hidden><h2>示意图</h2>{visual}</section>
<section class="atlas-text"><h2>文字索引</h2><nav aria-label="图解条目"><ul>{''.join(navigation)}</ul></nav>
{comparison}<div class="atlas-details">{details}</div></section></div>{metrics}</div>'''
        return self.page(route, view['title'], 'explore/', body, [('explore/', '图解')], atlas=True)

    def render(self):
        pages = {"index.html": self.home(), "topics/index.html": self.topics_page(),
                 "stages/index.html": self.stages_page(), "reference/index.html": self.reference_page(),
                 RELATIONSHIPS_ROUTE + 'index.html': self.relationships_page()}
        for items, route, render in (
            (self.groups.values(), lambda item: self.group_url(item['id']), self.group_page),
            (self.topics.values(), self.topic_url, self.topic_page),
            (self.stages.values(), lambda item: self.stage_url(item['id']), self.stage_page),
            (self.lessons.values(), lambda item: self.lesson_url(item['id']), self.lesson_page),
            (self.sources.values(), lambda item: self.source_url(item['id']), self.source_page),
        ):
            for item in items:
                pages[route(item) + 'index.html'] = render(item)
        pages['reference/sources.json'] = json_text(list(self.sources.values()))
        pages['reference/search-index.json'] = json_text(self.search_index())
        if self.questions:
            pages['practice/index.html'] = self.study_page('practice/', '练习', '用情境题检查理解，再用回想卡巩固。', 'data-practice')
            revision_mount = f'data-revision data-first-lesson="{escape(self.first_lesson["id"])}"'
            pages['revision/index.html'] = self.study_page('revision/', '我的复习', '收藏、已学课程和练习记录保存在当前浏览器。', revision_mount)
            pages['practice/revision-data.json'] = json_text(self.study_data())
        if self.atlas:
            pages['explore/index.html'] = self.atlas_index()
            for view in self.atlas:
                pages[self.atlas_url(view['id']) + 'index.html'] = self.atlas_page(view)
        return {name: value.encode('utf-8') for name, value in pages.items()}


def date_label(value: str) -> str:
    parsed = date.fromisoformat(value)
    return f"{parsed.year}年{parsed.month}月{parsed.day}日"


def root_url(route):
    return '../' * route.count('/') or './'


def filter_item(contexts):
    return f'data-filter-item="{escape(json.dumps(contexts, ensure_ascii=False))}"'


def coverage_badge(coverage):
    return f'<span class="coverage coverage-{coverage}">{COVERAGE[coverage]}</span>'


def atlas_button(node):
    return f'<button type="button" data-atlas-visual="{node["id"]}" aria-pressed="false">{escape(node["title"])}</button>'


def atlas_presets(view):
    controls, summaries, tables = [], [], []
    site_area = view['site_area']
    for preset in view['presets']:
        identifier = preset['id']
        title = escape(preset['title'])
        controls.append(f'<label><input type="radio" name="atlas-preset" value="{identifier}">{title}</label>')
        indicators = [
            ('counted-area', '容积率', '计容建筑面积', preset['counted_area'], f'{preset["counted_area"] / site_area:.2f}'),
            ('footprint', '建筑密度', '建筑基底面积', preset['footprint'], f'{preset["footprint"] / site_area:.0%}'),
            ('green-area', '绿地率', '计入绿地的面积', preset['green_area'], f'{preset["green_area"] / site_area:.0%}'),
        ]
        summaries.append(f'<dl class="atlas-quick-results" data-atlas-results="{identifier}" hidden>' + ''.join(
            f'<div data-atlas-indicator="{node}"><dt>{label}</dt><dd>{result}</dd></div>'
            for node, label, _, _, result in indicators) + '</dl>')
        rows = ''.join(f'<tr><th scope="row">{label}</th><td>{category} {area:,} m²</td>'
                       f'<td>用地面积 {site_area:,} m²</td><td>{result}</td></tr>'
                       for _, label, category, area, result in indicators)
        tables.append(f'''<div class="table-wrap" tabindex="0" role="region" aria-label="{title}的示例指标" data-atlas-metrics="{identifier}">
<table><caption>{title} · 示例指标</caption><thead><tr><th scope="col">指标</th><th scope="col">分子</th>
<th scope="col">分母</th><th scope="col">示例结果</th></tr></thead><tbody>{rows}</tbody></table></div>''')
    return (f'<fieldset class="atlas-presets" data-atlas-presets hidden><legend>比较体量方案</legend>{"".join(controls)}</fieldset>'
            + f'<div aria-live="polite">{"".join(summaries)}</div>',
            f'<section class="atlas-metrics"><h2>面积和指标</h2>{"".join(tables)}</section>')


def owned_path(output_dir, name):
    name = PurePosixPath(name)
    path = output_dir / name
    if name.is_absolute() or '..' in name.parts or not path.resolve().is_relative_to(output_dir):
        raise ValueError(f'invalid generated path: {name}')
    return path


def build_site(output_dir: Path, *, profile: str) -> None:
    catalogue = load_catalogue(ROOT / 'content', ROOT.parent, profile=profile)
    relationships = load_relationships()
    files = Site(catalogue, relationships).render()
    files.update(diagram_assets(relationships))
    files.update({f'assets/{name}': (ROOT / 'assets' / name).read_bytes() for name in ASSETS})
    output_dir = output_dir.resolve()
    authored = [ROOT / name for name in ('assets', 'content', 'tests')]
    if ROOT.is_relative_to(output_dir) or any(output_dir.is_relative_to(path) for path in authored):
        raise ValueError('choose a separate generated output directory')
    manifest = owned_path(output_dir, MANIFEST)
    previous = set(json.loads(manifest.read_text(encoding='utf-8'))) if manifest.is_file() else set()
    targets = {name: owned_path(output_dir, name) for name in files}
    stale = [owned_path(output_dir, name) for name in sorted(previous - files.keys())]
    for name, target in targets.items():
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(files[name])
    for path in stale:
        if path.is_file():
            path.unlink()
    manifest.write_text(json_text(sorted(files)), encoding='utf-8')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--profile', choices=('preview', 'pilot'), default='pilot')
    parser.add_argument('--output', type=Path, default=ROOT / 'public')
    args = parser.parse_args()
    try:
        build_site(args.output, profile=args.profile)
    except (OSError, ValueError) as error:
        parser.exit(1, f'{error}\n')
    print(f'{args.profile} site written to {args.output.resolve()}')


if __name__ == '__main__':
    main()
