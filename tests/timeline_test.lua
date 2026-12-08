-- Run from the repo root: lua tests/timeline_test.lua
package.path = "src/?.lua;" .. package.path
local Timeline = require("Timeline")

local keys = {}
assert(Timeline.sample(keys, 1) == nil, "no keys -> nil")

Timeline.setKey(keys, 2, "b")
Timeline.setKey(keys, 0, "a")
Timeline.setKey(keys, 4, "c")
Timeline.setKey(keys, 2, "B") -- replaces, does not duplicate
assert(#keys == 3 and keys[1].t == 0 and keys[2].value == "B" and keys[3].t == 4, "sorted, replaced")

local a, b, alpha = Timeline.sample(keys, 1)
assert(a == "a" and b == "B" and alpha == 0.5, "midpoint")
a, b, alpha = Timeline.sample(keys, -1)
assert(a == "a" and b == "a" and alpha == 0, "before first key holds")
a, b, alpha = Timeline.sample(keys, 9)
assert(a == "c" and b == "c" and alpha == 0, "after last key holds")
a, b, alpha = Timeline.sample(keys, 2)
assert(a == "a" and b == "B" and alpha == 1, "exactly on a key")

print("timeline tests passed")
