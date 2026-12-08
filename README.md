# Keyframe Animator

A small Roblox Studio plugin for animating Parts and Models with keyframes. Pose an object, add a key, move the playhead, pose it again, and play it back.

## Install

**With [Rojo](https://rojo.space):**

```bash
rojo build -o KeyframeAnimator.rbxmx
```

Move `KeyframeAnimator.rbxmx` into your Studio Plugins folder (Studio: Plugins tab → Plugins Folder) and restart Studio.

**By hand:** in Studio, add a `Script` named `KeyframeAnimator` and paste in `src/init.server.lua`. Add a `ModuleScript` named `Timeline` inside it and paste in `src/Timeline.lua`. Right-click the Script and choose **Save as Local Plugin**.

## Use

1. Click **Animator** in the Plugins tab to open the timeline.
2. Select a Part or Model, place it, and press **Add Key**.
3. Click or drag on the timeline to move the playhead, move the object, and press **Add Key** again.
4. Press **Play** to loop the animation. Set its length in seconds in the box next to **Clear**.
5. **Reset Pose** puts every animated object back where it was when first keyed. **Clear** does that and deletes all keys.

Keys snap to 30 frames per second. Motion between keys is eased (sine in-out).

## Limits

- Keys live in memory only: they are lost when Studio closes or the plugin reloads.
- Moves whole Parts and Models by their pivot. It does not pose character rigs (Motor6D joints) or export to Roblox animations.

## Test

The keyframe logic is plain Lua:

```bash
lua tests/timeline_test.lua
```
