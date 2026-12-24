---
title: "{{ replace .Name "-" " " | title }}" # If there is a figure, the title starts with it
date: {{ .Date }}
draft: true
article: "" # The folder name of the post in content/blog/ it comes from
figure: "" # Optional: the number that proves the point, set very big. "410" for "410 bricks for a 10 by 10 foot wall"
more: "" # The button, up to 19 characters: "Move the fog slider". Leave it out for "Read the full story"
about: "" # Its subject in two to four words, such as "rocket landings"
feel: surprising # useful, surprising or playful
level: 1 # 1 anyone, 2 some interest, 3 technical
# place: [IN] # Only if it matters in some countries and not in others
# Without a photo, the short uses the article's drawing. With one, all of these are needed:
# photo:
#   src: "robots/davinci.webp" # in static/images/blog/
#   alt: ""
#   by: ""
#   url: ""
#   licence: "" # see layouts/partials/blog/photo-credit.html
#   ground: "#3a2317" # the colour behind the words, taken from the photo
#   accent: "#ffc48a" # the big number
---

30 to 55 words, in your own words, that make sense without the article. Say one thing, with the number that proves it.
