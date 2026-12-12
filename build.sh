#!/bin/sh
# Rebuild site/app.js from src/ modules
cd "$(dirname "$0")" && cat src/*.js > site/app.js && node --check site/app.js && echo built site/app.js
