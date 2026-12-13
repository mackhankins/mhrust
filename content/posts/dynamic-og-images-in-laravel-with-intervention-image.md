---
title: "Dynamic OG Images in Laravel with Intervention Image"
date: "2026-04-05"
excerpt: "Generate branded social cards for your blog posts on the fly using Intervention Image v4, with caching, custom fonts, and zero external services."
image: "posts/01KNF24XF8MGBYW4C0A2RWVN3E.png"
tags: ["laravel"]
draft: false
---
When you share a blog post on Twitter or Discord, the link preview is often the first impression. A plain URL with no image? Easy to scroll past. A branded card with the post title and your site's design language? That stops the thumb.

Most solutions involve external services or complex headless browser setups. I wanted something simpler: a single Laravel controller that generates social card PNGs on the fly, using my site's own fonts and color palette, cached for a week.

## The Setup

One package, no external services:

```bash
composer require intervention/image
```

Intervention Image v4 ships with both GD and Imagick drivers. I went with Imagick for better text rendering, but GD works fine too.

I also downloaded my site's display fonts (Syne and Newsreader) as TTF files into `resources/fonts/` so the generated images match the site's typography exactly.

## The Route

A single route appended to the blog post URL pattern:

```php
Route::get('/blog/{post:slug}/og-image.png', OgImageController::class)
    ->name('blog.og-image');
```

The `.png` extension is intentional. Social platform crawlers expect an image URL, and this makes it unambiguous.

## The Controller

The entire generator is a single invokable controller. The `__invoke` method handles caching, and a private `generate` method does the actual image composition:

```php
class OgImageController extends Controller
{
    private const WIDTH = 1200;
    private const HEIGHT = 630;

    public function __invoke(Post $post): Response
    {
        $cacheKey = "og-image-{$post->id}-{$post->updated_at->timestamp}";

        $imageData = Cache::remember($cacheKey, now()->addDays(7), function () use ($post) {
            return $this->generate($post);
        });

        return response($imageData, 200, [
            'Content-Type' => 'image/png',
            'Cache-Control' => 'public, max-age=604800',
        ]);
    }
}
```

The cache key includes the post's `updated_at` timestamp, so editing a post automatically busts the cache. No manual invalidation needed.

## Building the Canvas

The `generate` method composes the image layer by layer:

```php
private function generate(Post $post): string
{
    $manager = new ImageManager(Driver::class);
    $canvas = $manager->createImage(self::WIDTH, self::HEIGHT);

    $canvas->fill('#0a0c12');

    $this->drawGradientBackground($canvas);

    // Decorative amber accent line
    $canvas->drawRectangle(function ($draw) {
        $draw->size(60, 4);
        $draw->at(80, 80);
        $draw->background('#c9a872');
    });

    $titleY = $this->drawTitle($canvas, $post->title, self::WIDTH - 80);

    if ($post->excerpt && $titleY < 380) {
        $titleY = $this->drawExcerpt(
            $canvas, $post->excerpt, $titleY + 24, self::WIDTH - 80
        );
    }

    // Tags, branding...
    $this->drawBranding($canvas);

    return $canvas->encode(new PngEncoder)->toString();
}
```

Each `draw` method positions elements using absolute coordinates. The layout adapts based on title length — shorter titles get a larger font size, longer titles scale down and wrap.

## Word Wrapping

Intervention Image doesn't have built-in word wrap for text, so I wrote a simple helper using PHP's `imagettfbbox` to measure text width and break lines:

```php
private function wordWrap(
    string $text, string $fontPath, int $fontSize, int $maxWidth
): array {
    $words = explode(' ', $text);
    $lines = [];
    $currentLine = '';

    foreach ($words as $word) {
        $testLine = $currentLine === '' ? $word : $currentLine . ' ' . $word;
        $box = imagettfbbox($fontSize, 0, $fontPath, $testLine);

        if ($box && ($box[2] - $box[0]) > $maxWidth && $currentLine !== '') {
            $lines[] = $currentLine;
            $currentLine = $word;
        } else {
            $currentLine = $testLine;
        }
    }

    if ($currentLine !== '') {
        $lines[] = $currentLine;
    }

    return $lines;
}
```

This measures each word as it's added to the current line. When the line would exceed `$maxWidth`, it wraps to the next line. Simple, but it handles every title I've thrown at it.

## The Background Texture

A flat dark rectangle looks lifeless. I added two subtle touches:

```php
// Subtle teal glow in bottom-right
$canvas->drawEllipse(function ($draw) {
    $draw->size(600, 400);
    $draw->at(self::WIDTH - 100, self::HEIGHT + 50);
    $draw->background('rgba(91, 168, 168, 0.05)');
});

// Horizontal scan lines for grain texture
for ($i = 0; $i < self::HEIGHT; $i += 4) {
    $alpha = ($i % 8 === 0) ? 0.03 : 0.015;
    $canvas->drawLine(function ($draw) use ($i, $alpha) {
        $draw->from(0, $i);
        $draw->to(self::WIDTH, $i);
        $draw->color("rgba(255, 255, 255, {$alpha})");
        $draw->width(1);
    });
}
```

Nearly invisible glows and scan lines. You don't consciously notice them, but they give the card depth that a flat background doesn't have.

## Wiring Up the Meta Tags

The blog post view passes the OG image route to the layout:

```blade
<x-layouts.app
    :title="$post->title"
    :meta-description="$post->excerpt"
    :meta-image="route('blog.og-image', $post)"
    :meta-url="route('blog.show', $post)"
>
```

And the layout renders the standard Open Graph and Twitter Card tags:

```html
<meta property="og:image" content="{{ $metaImage }}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{{ $metaImage }}">
```

The `og:image:width` and `og:image:height` tags tell platforms the exact dimensions upfront, so they can render the card correctly without downloading the image first.

## The Result

Every blog post now gets a branded social card that matches my site's design. No external services, no headless browsers, no build step. Just a Laravel controller, three font files, and about 200 lines of PHP.

The cards are generated on first request and cached for a week. Editing a post busts the cache automatically. Total generation time is under 200ms with Imagick.

Sometimes the simplest solution is the right one.
