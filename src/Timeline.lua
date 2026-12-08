-- Keyframe storage and sampling. Plain Lua (no Roblox types) so it can be tested outside Studio.
local Timeline = {}

-- Insert the key at time t, or replace the key already there, keeping keys sorted by time.
function Timeline.setKey(keys, t, value)
	for i, k in ipairs(keys) do
		if k.t == t then
			k.value = value
			return
		end
		if k.t > t then
			table.insert(keys, i, { t = t, value = value })
			return
		end
	end
	table.insert(keys, { t = t, value = value })
end

-- Returns the key values on either side of t and how far t is between them (0..1), or nil with no keys.
function Timeline.sample(keys, t)
	local n = #keys
	if n == 0 then
		return nil
	end
	if t <= keys[1].t then
		return keys[1].value, keys[1].value, 0
	end
	if t >= keys[n].t then
		return keys[n].value, keys[n].value, 0
	end
	for i = 2, n do
		local a, b = keys[i - 1], keys[i]
		if t <= b.t then
			return a.value, b.value, (t - a.t) / (b.t - a.t)
		end
	end
end

return Timeline
