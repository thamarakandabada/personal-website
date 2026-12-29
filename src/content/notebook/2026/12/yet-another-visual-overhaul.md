---
title: Search, grids, and new hover styles
pubDate: 2026-12-01T23:00:00+01:00
description: Updates from Create Weekend
author: Thamara Kandabada
imageUrl: ''
imageAlt: ''
imageCaption: ''
sections:
- Everything Else
topics:
- Personal Website
- Design
- IndieWeb
---

I feel like there have been far too many meta updates on this blog recently. So this will be a short post. If you are visiting after a while, you may notice the following new additions:

## Search

You can now search this website. There is a search button in the corner of the top navigation menu, which launches a modal. The search runs client-side, powered by [Pagefind](https://pagefind.app/). It required minimal setup thanks to this package put together by a kind netizen: [astro-pagefind on GitHub](https://github.com/shishkin/astro-pagefind). Pagefind is customisable, but I haven't touched any of the settings yet. They look a bit beyond my tinkering abilities, so it will have to wait. I have tested the out-of-the-box functionality, and it works well. It will do for now.

## Grids everywhere

There are grids now on the homepage. I've also redone my [slashpages directory](/slashpages/) as grids. There are three kinds: two-column, three-column, and five-column, all of which neatly resize themselves to fit various screen sizes using media queries. The elements inside these grids, which I've classed `grid-box` for CSS purposes, have uniform styling. My favourite part is the hover effect. If the grid boxes are hyperlinked, they tilt ever so slightly, are painted in a subtle gradient, acquire a `box-shadow`, and the border pops. See an example for yourself on the homepage. Neat, isn't it?

By my own reckoning, the site doesn't look too "flat" anymore. There is a dynamism to some of the elements, and there is an air of modernity. I like this new look. It has taken many hours. And it has been fun putting it together.