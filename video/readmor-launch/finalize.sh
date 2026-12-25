#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
ffmpeg -y -loglevel error \
  -i readmor-launch-x.mp4 -i voice.wav -i music.wav \
  -filter_complex "[1:a]aresample=48000,apad=pad_dur=2.2,atrim=duration=32.2[voice];[2:a]aresample=48000,volume=0.20,afade=t=in:st=0:d=0.55,afade=t=out:st=30.7:d=1.5,atrim=duration=32.2[bed];[voice][bed]amix=inputs=2:duration=longest:weights='1 1',loudnorm=I=-16:TP=-1.2:LRA=10[a]" \
  -map 0:v:0 -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 48000 \
  -t 32.2 -movflags +faststart readmor-launch-x-final.mp4
mv readmor-launch-x-final.mp4 readmor-launch-x.mp4
