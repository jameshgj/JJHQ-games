#!/bin/bash
# bg.sh <out file> <command ...>: run one thing of mine in the background, my fuzz chain held meanwhile
o=$1; shift; (setsid nohup bash -c './solo.sh "$@" > "$0" 2>&1; echo done >> "$0"' "$o" "$@" > /dev/null 2>&1 &)
