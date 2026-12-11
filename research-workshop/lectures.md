---
layout: page
title: Lectures
nav_order: 3
description: The 11 lectures of the workshop, grouped by unit.
---

# Lectures

11 lectures in 6 units. Sessions run weekly on Monday mornings starting December 21, with breaks during exams and university holidays. Lecture pages are added as each session is published.

| Lecture | Unit | Topic |
|---|---|---|
{% for l in site.data.lectures -%}
| {{ l.label }} | {{ l.unit }} | **{{ l.title }}**{% if l.detail %}. {{ l.detail }}{% endif %} |
{% endfor %}

## Lecture pages

{% for module in site.modules %}
{{ module }}
{% endfor %}
