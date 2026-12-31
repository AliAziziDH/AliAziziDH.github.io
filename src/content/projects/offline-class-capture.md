---
title: "Offline Class Capture"
summary: "Zero-driver macOS CoreAudio Tap (~1% CPU, ~22 MB/90 min) streaming into offline TinyASR Markdown at 65–103× realtime on M3."
category: "app"
world: "tools"
actionVerb: "Explore Build"
status: "active"
audience: "hub"
featured: true
featuredOrder: 4
hasCaseStudy: true
year: 2026
lastUpdated: 2026-12-30
stack:
  - Swift
  - CoreAudio
  - C
  - Python
  - TinyASR
keyMetric: "~1% CPU · 65–103× realtime (M3)"
media:
  src: "/images/offline-class-capture-arch.png"
  alt: "Schematic pipeline diagram of Offline Class Capture showing macOS CoreAudio Process Tap, streaming TinyASR C inference, and timestamped Markdown output."
  kind: "image"
  fit: "contain"
  tone: "light"
  pendingAliAsset: false
conversationPrompt: "Building offline Apple Silicon audio capture, local ASR pipelines, or low-overhead macOS CLI tools? Reach out to compare notes."
links: {}
ogTitle: "Offline Class Capture — Local macOS Audio & TinyASR Tool by Ali Azizi"
ogDescription: "Offline macOS utility capturing system audio via CoreAudio Process Tap (~1% CPU) and transcribing to timestamped Markdown at 65–103× realtime on Apple M3."
ogImage: "/og/offline-class-capture.png"
---

## Problem & Constraint

Recording live technical lectures on macOS usually forces an awkward compromise: install a third-party virtual audio driver (BlackHole / loopback routing that breaks hardware volume keys), grant full Screen Recording permission, or upload private class recordings to cloud transcription APIs.

This local utility solves that in a two-step, **100% offline** pipeline where lecture audio never leaves the Mac: ultra-low-overhead system-audio capture during class, followed by fast native C transcription into AI-ready timestamped Markdown as soon as the session ends.

<figure>
  <img src="/images/offline-class-capture-arch.png" alt="Three-stage pipeline from CoreAudio Process Tap to streaming TinyASR inference and timestamped Markdown output" width="1200" height="750" loading="lazy" decoding="async" />
  <figcaption>Two-step offline architecture: native CoreAudio Process Tap capture into streaming float32 PCM inference with zero intermediate WAV files.</figcaption>
</figure>

## Architecture

1. **Native System-Audio Capture (`tap_audio.swift`):** Uses macOS 14.2+ CoreAudio Process Tap (`CATapDescription` + aggregate device) to record system audio — or specific app bundle IDs — directly into `16 kHz` mono AAC (`.m4a`). Requires zero virtual audio drivers, zero Screen Recording permission, preserves hardware volume keys, and renders a live terminal RMS meter with a configurable silence alert.
2. **Zero-Temp Streaming Inference (`transcribe.c` + `transcribe_md.py`):** Pipes `ffmpeg` directly as `16 kHz` mono `float32le` PCM into a compiled C TinyASR runner (`fa.tzf` + Silero VAD + `tinypar` neural paragraphing) with constant audio-buffer memory and no multi-hundred-megabyte intermediate WAV files.
3. **Structured Markdown Output (`record_class.py`):** Emits a `.md` transcript with YAML session metadata, 15-minute section headings, `[MM:SS]` paragraph anchors, optional per-course glossary context, and a `--transcribe-only` mode for previously downloaded recordings.

## Measured Performance (Apple M3, Live-Verified)

- **Live capture overhead:** ~1% CPU during class; **~22 MB** per 90-minute lecture in `16 kHz` mono AAC.
- **Offline transcription speed:** **72–103× realtime** on 5–7 minute lecture slices and live sessions, and **64.7× realtime** (`83.5 s` wall-clock for a full `5,400 s` / 90-minute stress run) at **398 MiB peak RSS** on 4 CPU threads.
- **Privacy guarantee:** Zero network calls after local model setup; both `.m4a` audio and `.md` transcripts stay strictly on disk.

## Honest Limits & Trade-offs

- **Math notation and English technical terms mangle:** Fast local Persian ASR handles conversational Persian well, but spoken mathematical expressions (e.g., indexed variables, matrix terms, or English optimization terminology mid-sentence) frequently corrupt. The workflow is intentionally designed to **pair the timestamped transcript with the lecture slides** rather than treat raw ASR text as standalone notes.
- **No public release yet:** This is a personal daily-driver build (not yet packaged as a public repository or signed universal binary). If you are working on CoreAudio Process Tap tooling or local Apple Silicon ASR workflows and want to compare approaches, use the conversation link below.
