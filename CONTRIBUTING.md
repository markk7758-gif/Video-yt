# Contributing

Thanks for helping. Bug fixes, features and docs are all welcome.

1. Fork the repo and make a branch.
2. Make your change. Keep the plugin in `src/`: `init.server.lua` is the plugin, `Timeline.lua` is the keyframe logic.
3. If you change `Timeline.lua`, add a check to `tests/timeline_test.lua` and run it:
   ```bash
   lua tests/timeline_test.lua
   ```
4. Try the plugin in Studio (see the README), then open a pull request saying what changed and how you tested it.

For a big change, open an issue first so we can agree on the approach.
