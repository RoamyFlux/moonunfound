#!/bin/sh
set -eu
rustc --edition=2024 --crate-type=cdylib --target wasm32-unknown-unknown -C opt-level=3 -C panic=abort -C strip=symbols -C link-arg=--export=__heap_base lab/particles.rs -o public/lab/rust.wasm
