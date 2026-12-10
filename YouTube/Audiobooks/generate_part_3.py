#!/usr/bin/env python3
"""Generate Part 3 of The Life of Adolf Hitler Audiobook using Kokoro TTS (af_heart)."""

import sys
from generate_audiobook import main

if __name__ == "__main__":
    sys.exit(main(["--part", "3", *sys.argv[1:]]))
