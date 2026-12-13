---
title: "Building a Practical AI Writing Studio in Laravel and Filament"
date: "2026-11-01"
excerpt: "I built an internal AI writing workflow in Laravel and Filament that can chat about ideas, reference older posts, attach Markdown documents, and create real drafts. The biggest lessons had less to do with prompting and more to do with product shape, tools, uploads, and production reality."
image: ""
tags: ["ai", "filament", "laravel", "openai"]
draft: true
---
I recently built an internal writing workflow inside a [Laravel](https://laravel.com/) app using [Filament](https://filamentphp.com/), [Livewire](https://livewire.laravel.com/), the [Laravel AI SDK](https://laravel.com/blog/introducing-the-laravel-ai-sdk), and [Codex](https://openai.com/codex/).

It lets me chat about blog ideas, reference older posts when needed, attach Markdown documents, and create draft posts directly in the CMS. The interesting part was not really adding AI to a Laravel app. That part is almost the least interesting part now. What made the project useful was figuring out the right shape for the feature, and then doing the less glamorous work around UX, uploads, storage, and production behavior so it actually felt reliable. That is the part I think is worth writing about.

## I started with the wrong abstraction

The first version was built like a normal Filament resource.

That sounded reasonable on paper. If the system was helping generate article ideas, it seemed natural to create something like an `ArticleIdea` resource and hang the conversation off of that. In practice, that was the wrong mental model.

It produced UI that was technically valid but product-wise off target:

- idea detail fields that did not matter
- a record-centric workflow when the real task was conversational
- extra ceremony before doing the one thing I actually wanted to do, which was talk to the assistant

What I actually needed was much simpler:

- a custom Filament page
- a sidebar of conversations
- one active thread
- a composer at the bottom
- optional context like referenced posts and attached Markdown files

That shift changed the whole project. It got better as soon as I stopped trying to make it look like CRUD.

## AI UX gets much better when it behaves like chat

Once the feature became a dedicated page instead of a resource, the UX problems became easier to see and easier to fix. The biggest improvements were not model changes. They were interface changes:

- replacing modal-driven actions with an inline composer
- making conversations persistent and easy to reopen
- improving scroll behavior for long threads
- adding better placement for starting a new conversation
- styling the chat so user messages actually looked like messages instead of stretched admin cards

That sounds obvious in hindsight, but it is an easy mistake to make inside admin tooling. A lot of AI features still get wrapped in forms, actions, and panels that belong to CRUD screens. The result usually feels clunky even when the model output is good. Conversational features need conversational affordances. That does not mean the UI has to mimic a consumer chat app exactly, but it does mean the interaction model has to match what the user is trying to do.

## The agent needed tools, not more prompt text

One of the early questions was how the assistant should use existing blog posts. The naive answer is to keep stuffing old content into prompts. That works right up until it becomes expensive, noisy, or unpredictable. What worked much better was giving the agent a few narrow tools:

- search existing posts
- fetch a specific post
- create a new draft
- update an existing draft

That gave the assistant access to the app in a way that was more controlled and more useful than dumping content into every prompt. The benefit is not just technical. It is editorial too. Sometimes I want the assistant to write from scratch. Sometimes I want it to look at an older post for voice or structure. Sometimes I want it to turn a conversation into a draft only when I explicitly say so. A tool-based setup maps much better to that workflow than one giant prompt ever could.

Here is the kind of shape that ended up working well:

```php
return [
    SearchPostsTool::class,
    GetPostTool::class,
    CreateDraftPostTool::class,
    UpdateDraftPostTool::class,
];
```

That is a small detail, but it reflects the bigger lesson: useful AI systems are usually not about giving the model more words. They are about giving it the right boundaries and the right actions.

## Memory helped, but memory was not enough

I wanted persistent conversations, and the Laravel AI SDK made that part fairly clean. But one thing this project reinforced is that memory and context are not the same thing. Remembering prior messages is helpful. It makes the assistant feel continuous, and it makes follow-up requests much more natural. Still, I had to explicitly decide what counted as durable context:

- the conversation history
- referenced posts selected during a message
- uploaded Markdown documents
- tools for reading and writing content in the app

That distinction matters because it changes how you design the whole system. If you say "the model has memory," it is easy to imply that everything important is now automatically available later. In practice, that is not how these workflows behave. I still had to be clear about what is remembered, what is reattached, what is fetched on demand, and what actions the assistant is allowed to take. Once I treated those as separate concerns, the system became easier to reason about.

## File uploads were where the real friction showed up

The most stubborn issues were not about prompting. They were about files. I wanted to attach Markdown documents to a conversation so I could say, in effect, "use this as the basis for a post." That sounds straightforward. It was not. Some of the issues only became obvious once storage and infrastructure were involved:

- temporary upload behavior changes depending on where files are stored
- S3-backed upload flows do not behave like local uploads
- reading a Livewire temporary upload like a normal local file can fail
- replaying raw inline file data to the AI provider is not as durable as using provider-managed file IDs

This is one of the better reminders I got from the whole build: AI features are still just software features. They inherit all the normal complexity of production software:

- storage drivers
- remote object stores
- temp file lifecycles
- cleanup behavior
- provider API constraints

The most useful fix was not clever. It was moving toward a more production-friendly attachment flow and respecting how Livewire and the provider actually handle files.

## Production reality forces better decisions

Like a lot of internal tools, this feature felt almost done more than once before it was actually ready. The happy path came together quickly. The rough edges only showed up once the workflow had to behave like a real part of the app:

- long-running conversations needed better scroll behavior
- the composer had to feel stable while typing
- uploaded files needed to work against remote storage assumptions
- the final experience needed to feel like part of the CMS, not an experiment inside it

That is usually where the real product work starts. It is easy to mistake "the assistant responded correctly" for "the feature is done." In practice, production readiness is where a project like this either becomes trustworthy or stays a demo.

## The biggest lesson had nothing to do with prompt engineering

If I had to reduce the whole thing to one takeaway, it would be this: the breakthrough was not prompt engineering. It was realizing the feature should be designed around the writing workflow, not around the model. That meant asking simpler questions:

- What is the user actually trying to do?
- What context should the system have access to?
- What actions should the assistant be allowed to take?
- What should the interface feel like while that is happening?

Once those answers got clearer, the implementation got simpler too. The final system is not especially flashy. It is just practical:

- chat with Codex
- reference old posts when needed
- attach Markdown documents
- turn useful conversations into real draft posts

That is probably the bigger lesson for building AI features inside real products. The impressive part is rarely the model alone. The impressive part is getting the workflow right for the way I write.
