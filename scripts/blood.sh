#!/bin/sh
set -eu
cd lab/blood
blood load .
blood build --target wasm32-unknown-unknown --emit cdylib --release -o ../../public/lab/blood.wasm
