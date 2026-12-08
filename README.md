# Keyframe Animator

[![CI](https://github.com/markk7758-gif/Video-yt/actions/workflows/ci.yml/badge.svg)](https://github.com/markk7758-gif/Video-yt/actions/workflows/ci.yml)

A free, open source keyframe animation plugin for Roblox Studio. Animate Parts, Models and character rigs on a timeline, play them back in Studio, and export rig animations to Roblox.

## Install

**Download:** grab `KeyframeAnimator.rbxmx` from the [latest release](https://github.com/markk7758-gif/Video-yt/releases/latest), move it into your Studio Plugins folder (Studio: Plugins tab → Plugins Folder) and restart Studio.

**Build it yourself with [Rojo](https://rojo.space):**

```bash
rojo build -o KeyframeAnimator.rbxmx
```

**By hand:** in Studio, add a `Script` named `KeyframeAnimator` and paste in `src/init.server.lua`. Add a `ModuleScript` named `Timeline` inside it and paste in `src/Timeline.lua`. Right-click the Script and choose **Save as Local Plugin**.

## Use

Click **Animator** in the Plugins tab to open the timeline.

**Parts and Models**
1. Select a Part or Model, place it, and press **Add Key**.
2. Click or drag on the timeline to move the playhead, move the object, and press **Add Key** again.

**Character rigs (R6, R15 or any Motor6D rig)**
1. Click a body part. Rotate handles appear on it.
2. Drag the handles to pose the joint, then press **Add Key**.
3. Move the playhead, pose again, add another key.
4. Press **Export** to turn the rig's keys into a looping `KeyframeSequence` (saved in `ServerStorage.KeyframeAnimatorExports`) and open Roblox's upload dialog to get an animation ID.

**Everything else**
- **Play** loops the animation. Set its length in seconds in the box after **Export**.
- **Reset Pose** puts every animated object back where it was when first keyed. **Clear** does that and deletes all keys.
- Keys snap to 30 frames per second and ease smoothly (sine in-out) between keys.
- Keys are saved in the place (`ServerStorage.KeyframeAnimatorData`), so they're still there after you close and reopen Studio. Delete that folder to remove them.

## Limits

- **Export** only includes rig joints. Parts and Models animate in Studio only.
- One easing style for every key.

## Test

The keyframe logic is plain Lua:

```bash
lua tests/timeline_test.lua
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Bug reports and feature ideas go in [Issues](https://github.com/markk7758-gif/Video-yt/issues).

## License

[MIT](LICENSE)
