---
title: "Process Files 4.0 \u2014 Batch File Processing for Digital Archives"
date: "2026-03-26"
excerpt: "How I built a modular Bash toolkit to convert messy archive collections into clean, web-ready access copies."
image: "posts/01KMZM8XZQ22VE3WK50CX8RTKK.png"
tags: ["bash", "libvips"]
draft: false
---
Every digital archive eventually hits the same problem: you have a directory full of original files — TIFFs from scanners, Word documents, spreadsheets, audio recordings — and you need web-friendly versions of all of them. Thumbnails, preview images, zoomable tilesets, PDFs, compressed audio. Doing this by hand doesn't scale.

Process Files is the tool I built to handle this. Point it at a source directory, tell it which formats to process, and it handles the rest.

## The Architecture

The core idea is simple: a main orchestrator script (`start.sh`) that discovers and runs format-specific modules. Each module is a self-contained Bash script responsible for one file type.

```bash
# Run all modules against a source directory
./start.sh /path/to/collection

# Or pick specific formats with watermarking enabled
./start.sh -m tif,pdf -w /path/to/collection
```

The orchestrator parses CLI flags, sets up working and output directories, then loops through either all modules or just the ones you requested:

```bash
# If no modules specified, run them all
if [ -z $MODULES ]; then
    for module in $MODULES_DIR*.sh; do
        bash $module $SOURCE $WORKING_DIR $PROCESSED_DIR $NOTILES $WATERMARK
    done
fi

# Otherwise, run only the requested modules
for i in $(echo $MODULES | sed "s/,/ /g"); do
    if [ -f $MODULES_DIR$i".sh" ]; then
        bash $MODULES_DIR$i".sh" $SOURCE $WORKING_DIR $PROCESSED_DIR $NOTILES $WATERMARK
    fi
done
```

## Directory Structure Preservation

One of the trickier parts was preserving nested folder structures from the source. Archives aren't flat — they have subdirectories for series, boxes, folders. The output needs to mirror that hierarchy.

Each module walks the source directory, strips the base path to extract relative paths, and tracks unique directories and files in text manifests:

```bash
for file in $(find $SOURCE -type f -iname "$FILE_PATTERN" \
    ! -path "$PROCESSED_DIR*" ! -path "$WORKING_DIR*"); do

    raw=${file#"$SOURCE"}
    filename=${raw#"/"}
    directory=${raw%/*}
    directory=${directory#"/"}

    if [ ! -z "$directory" ]; then
        if ! grep -Fxq $directory $MODULE_WORKING_DIRECTORY/directories.txt; then
            echo "$directory" >> $MODULE_WORKING_DIRECTORY/directories.txt
        fi
    fi

    if ! grep -Fxq $filename $MODULE_WORKING_DIRECTORY/files.txt; then
        echo $filename >> $MODULE_WORKING_DIRECTORY/files.txt
    fi
done
```

These manifests drive the rest of the pipeline — directory creation, file conversion, and output placement all read from them.

## The Image Pipeline

The TIFF module is the most involved. For each source TIFF, it:

1. Converts to JPEG (with optional watermark)
2. Generates a 100x100 thumbnail
3. Generates a 500px preview
4. Creates a Zoomify tileset for deep-zoom viewing

```bash
while read line; do
    no_ext="${line%.*}"

    if [ "$WATERMARK" == "true" ]; then
        apply_watermark "$SOURCE/$line" "$MODULE_WORKING_DIRECTORY/jpeg/$no_ext.jpg"
    else
        convert "$SOURCE/$line" "$MODULE_WORKING_DIRECTORY/jpeg/$no_ext.jpg"
    fi

    convert -resize 100x100 "$MODULE_WORKING_DIRECTORY/jpeg/$no_ext.jpg" \
        "$PROCESSED_DIR/100/$no_ext.jpg"
    convert -resize 500x500 "$MODULE_WORKING_DIRECTORY/jpeg/$no_ext.jpg" \
        "$PROCESSED_DIR/500/$no_ext.jpg"

    if [ "$NOTILES" == "false" ]; then
        vips dzsave "$MODULE_WORKING_DIRECTORY/jpeg/$no_ext.jpg"[autorotate=true] \
            "$PROCESSED_DIR/zoom/$no_ext" --layout zoomify --vips-progress
    fi
done < $MODULE_WORKING_DIRECTORY/files.txt
```

The tileset generation uses libvips with the Zoomify layout, which produces a tile pyramid that can be loaded by any deep-zoom viewer. The `autorotate=true` flag handles images with EXIF rotation metadata so they display correctly regardless of how the scanner saved them.

## Adaptive Watermarking

The watermark system picks between two watermark sizes based on image dimensions. Larger images get a smaller repeating watermark tile so it doesn't dominate the image, while smaller images get a proportionally larger one:

```bash
apply_watermark() {
    local infile="$1"
    local outfile="$2"

    basew=$(identify -format '%w' "$infile")
    baseh=$(identify -format '%h' "$infile")

    if [ $baseh -gt 1024 ] || [ $basew -gt 1024 ]; then
        wmfile="$SCRIPT_DIR/watermark_small.png"
    else
        wmfile="$SCRIPT_DIR/watermark.png"
    fi

    composite -tile "$wmfile" "$infile" "$outfile"
}
```

ImageMagick's `composite -tile` repeats the watermark PNG across the entire image surface — simple and effective.

## Document and Audio Conversion

The other modules follow the same pattern but with different tools. Word documents go through unoconv to produce PDFs, HTML files get converted via Pandoc and LaTeX, and WAV files are compressed to 320kbps MP3 with LAME:

```bash
# Word to PDF
unoconv -f pdf -o "$PROCESSED_DIR/pdf/$line.pdf" "$SOURCE/$line"

# WAV to MP3
lame -b 320 -h "$SOURCE/$line" "$PROCESSED_DIR/audio/$line.mp3"
```

## What I'd Do Differently

This tool has been through four major versions. If I were starting fresh, I'd probably reach for a language with better error handling and parallelism — Bash gets the job done but swallowing errors silently is its default behavior, and there's no easy way to process files concurrently across CPU cores.

That said, the dependency on external tools like ImageMagick, VIPS, and unoconv means Bash is actually a reasonable glue language here. The real work happens in those tools — the script is just orchestration.

The module system has held up well. Adding a new format means dropping a new `.sh` file into the modules directory. The orchestrator picks it up automatically. Sometimes the simplest architecture is the right one.
