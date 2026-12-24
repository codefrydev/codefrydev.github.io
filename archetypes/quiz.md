---
title: "{{ replace .Name "-" " " | title }}"
linkTitle: ""
date: {{ .Date }}
draft: true
description: "" # What the reader finds out by the end, in under 160 characters
postType: "quiz"
topic: software # see data/blog_topics.yaml
interactive: "Ten questions"
coverAlt: ""
takeaways:
  - ""
categories:
  - Quizzes
tags:
  - Quiz
sources:
  - title: ""
    url: ""
    note: ""
next: []
---

Two or three sentences: why most people get this wrong, and how many of the answers are which.

{{ "{{<" }} quiz title="" caption="" choices="True | False" share="I got {score} out of {total}. Can you beat it?" verdicts="For a low score. | For a good one. | For full marks." {{ ">}}" }}
ask: The question
answer: True
why: The reason, with the detail that gives it away in **bold**.

ask: A question with its own choices
choices: One | Two | Three
answer: Two
why: The reason.
{{ "{{<" }} /quiz {{ ">}}" }}

## What to remember

The rule behind the answers. This is the part people come back for.
