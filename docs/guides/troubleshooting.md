---
title: "Troubleshooting"
section: troubleshooting
order: 8
description: "Why a name is not found, and other questions."
---

## A name is not found by its sound

It has no reading, or the wrong one. Check what the reader gave (`entry.reading` and `entry.source`), and put the right one in `corrections` or in your data.

## A typing mistake is not forgiven

Mistakes are looked for only when nothing else matches, from four letters on, counted in Latin letters. A query typed in kana alone needs eight.

## The list is prepared again at every key

`items` or `entry` changes between renders. Keep both outside the component, or memoize them.

## Enter does not choose while typing Japanese

That is meant: the first Enter confirms the word. Press Down, then Enter.

## `createReader` cannot find Nanori or Kirimoji

They are optional: `npm install @johnmorrisdotca/nanori @johnmorrisdotca/kirimoji`.
