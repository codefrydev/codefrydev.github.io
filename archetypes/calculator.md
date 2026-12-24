---
title: "{{ replace .Name "-" " " | title }}" # The question the calculator answers
linkTitle: ""
date: {{ .Date }}
draft: true
description: "" # Under 160 characters. Say what goes in and what comes out
postType: "calculator"
topic: everyday # see data/blog_topics.yaml
interactive: "" # Such as "Leave planner"
coverAlt: ""
takeaways:
  - "The answer for an ordinary case, so nobody has to use the calculator to learn something."
categories:
  - Calculators
tags:
  - Calculators
sources:
  - title: ""
    url: ""
    note: ""
next: []
---

One or two sentences, then the calculator. It goes first.

{{ "{{<" }} demo kind="NAME" title="" {{ ">}}" }}What to do with it.{{ "{{<" }} /demo {{ ">}}" }}

## The quick answer

A table of the most common cases.

## How the sum works

## When the answer is wrong

The cases it can't handle.
