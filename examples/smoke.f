#!/usr/bin/env fracture

/*
  Fracture smoke test file for VS Code syntax support.
  Covers: comments, strings, const, types, function signatures,
  array-first calls, module calls, methods, and chain calls.
*/

import math;
import file;
import script;
import string;

import library [
    linux = "libc.so.6",
    macos = "libSystem.B.dylib",
    windows = "msvcrt.dll"
] as libc
{
    //!\brief Returns the length of a C string in bytes.
    f::length [text: cstring] -> size_t as "strlen";
}


const feature_on = true;
const feature_off = false;

n: int = 10;
title: string = "Fracture";
alt: string = "Language";
let data = [1, 2, 3, name = "fracture"];

f::hello {
  ["hello"] print;
}

f::add [a, b] {
  ret [a, b] math::add;
}

f::typed [] -> int {
  ret 1;
}

[data.name] print;
[data:size] print;

["sum", [n, 2] math::add] print;
[alt] string::from_value >> print;

if [feature_on && !feature_off] do {
  ["enabled"] print;
} else do {
  ["disabled"] print;
}

for [i in 1 .. 3] do {
  [i] print;
}

//
//!\brief Doubles a value while demonstrating function attributes.
//
@trace(args, result)
@profile
f::twice [value]
{
    ret value + value;
}

[[6] twice, " ", ["Fracture"] libc::length, " ", [] script::path] print;
