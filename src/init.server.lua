-- Keyframe Animator: key Parts, Models and rig joints on a timeline, scrub or play them back, export rig animations.
local ChangeHistoryService = game:GetService("ChangeHistoryService")
local CoreGui = game:GetService("CoreGui")
local HttpService = game:GetService("HttpService")
local RunService = game:GetService("RunService")
local Selection = game:GetService("Selection")
local ServerStorage = game:GetService("ServerStorage")
local TweenService = game:GetService("TweenService")

-- Animating is edit-time work; during a play test this would fight the game's own physics and scripts.
if RunService:IsRunning() then
	return
end

local Timeline = require(script.Timeline)

local FPS = 30 -- keys snap to whole frames
local DATA = "KeyframeAnimatorData" -- ServerStorage folder that keeps keys with the place
local EXPORTS = "KeyframeAnimatorExports"

-- A target is a BasePart or Model (moved by its pivot) or a Motor6D rig joint (posed by its Transform).
local tracks = {} -- [target] = { keys = { {t, value = CFrame} }, rest = CFrame }
local length = 5
local now = 0
local playing = false

-- UI ---------------------------------------------------------------------

local toolbar = plugin:CreateToolbar("Keyframe Animator")
local toggle = toolbar:CreateButton("Animator", "Open the keyframe timeline", "")
toggle.ClickableWhenViewportHidden = true

local widget = plugin:CreateDockWidgetPluginGui(
	"KeyframeAnimator",
	DockWidgetPluginGuiInfo.new(Enum.InitialDockState.Bottom, false, false, 560, 110, 360, 100)
)
widget.Title = "Keyframe Animator"

local theme = settings().Studio.Theme
local function color(c)
	return theme:GetColor(c)
end

local function new(class, props)
	local obj = Instance.new(class)
	for k, v in pairs(props) do
		obj[k] = v
	end
	return obj
end

local root = new("Frame", {
	Size = UDim2.fromScale(1, 1),
	BackgroundColor3 = color(Enum.StudioStyleGuideColor.MainBackground),
	BorderSizePixel = 0,
	Parent = widget,
})

local row = new("Frame", {
	Size = UDim2.new(1, -16, 0, 28),
	Position = UDim2.fromOffset(8, 8),
	BackgroundTransparency = 1,
	Parent = root,
})
new("UIListLayout", {
	FillDirection = Enum.FillDirection.Horizontal,
	Padding = UDim.new(0, 6),
	SortOrder = Enum.SortOrder.LayoutOrder,
	Parent = row,
})

local order = 0
local function control(class, text, width)
	order += 1
	return new(class, {
		Text = text,
		Size = UDim2.fromOffset(width, 28),
		LayoutOrder = order,
		BackgroundColor3 = color(Enum.StudioStyleGuideColor.Button),
		TextColor3 = color(Enum.StudioStyleGuideColor.ButtonText),
		Parent = row,
	})
end

local addBtn = control("TextButton", "Add Key", 80)
local playBtn = control("TextButton", "Play", 60)
local resetBtn = control("TextButton", "Reset Pose", 90)
local clearBtn = control("TextButton", "Clear", 60)
local exportBtn = control("TextButton", "Export", 70)
local lengthBox = control("TextBox", tostring(length), 50)
lengthBox.ClearTextOnFocus = false
local timeLabel = control("TextLabel", "", 120)
timeLabel.BackgroundTransparency = 1
timeLabel.TextColor3 = color(Enum.StudioStyleGuideColor.MainText)

local bar = new("TextButton", {
	Text = "",
	AutoButtonColor = false,
	Size = UDim2.new(1, -16, 0, 40),
	Position = UDim2.fromOffset(8, 48),
	BackgroundColor3 = color(Enum.StudioStyleGuideColor.InputFieldBackground),
	Parent = root,
})
local markers = new("Folder", { Parent = bar })
local playhead = new("Frame", {
	Size = UDim2.new(0, 2, 1, 0),
	BackgroundColor3 = Color3.fromRGB(255, 80, 80),
	BorderSizePixel = 0,
	ZIndex = 3,
	Parent = bar,
})

-- Logic ------------------------------------------------------------------

local function read(target)
	return if target:IsA("Motor6D") then target.Transform else target:GetPivot()
end

local function write(target, cf)
	if target:IsA("Motor6D") then
		target.Transform = cf
	else
		target:PivotTo(cf)
	end
end

local function valueAt(track, t)
	local a, b, alpha = Timeline.sample(track.keys, t)
	return a and a:Lerp(b, TweenService:GetValue(alpha, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut))
end

-- The rig joint that moves this part, if the part belongs to a rig.
local function jointFor(part)
	local rig = part:FindFirstAncestorOfClass("Model")
	if rig then
		for _, d in ipairs(rig:GetDescendants()) do
			if d:IsA("Motor6D") and d.Part1 == part then
				return d
			end
		end
	end
	return nil
end

local function applyPose()
	for target, track in pairs(tracks) do
		local cf = target.Parent and valueAt(track, now)
		if cf then
			write(target, cf)
		end
	end
end

local function save()
	local folder = ServerStorage:FindFirstChild(DATA) or new("Folder", { Name = DATA, Parent = ServerStorage })
	folder:ClearAllChildren()
	folder:SetAttribute("Length", length)
	for target, track in pairs(tracks) do
		local keys = {}
		for _, k in ipairs(track.keys) do
			table.insert(keys, { k.t, k.value:GetComponents() })
		end
		local ref = new("ObjectValue", { Name = target.Name, Value = target, Parent = folder })
		ref:SetAttribute("Track", HttpService:JSONEncode({ rest = { track.rest:GetComponents() }, keys = keys }))
	end
end

local function load()
	local folder = ServerStorage:FindFirstChild(DATA)
	if not folder then
		return
	end
	length = folder:GetAttribute("Length") or length
	for _, ref in ipairs(folder:GetChildren()) do
		local ok, data = pcall(HttpService.JSONDecode, HttpService, ref:GetAttribute("Track") or "")
		if ok and ref:IsA("ObjectValue") and ref.Value then
			local track = { keys = {}, rest = CFrame.new(table.unpack(data.rest)) }
			for _, k in ipairs(data.keys) do
				table.insert(track.keys, { t = k[1], value = CFrame.new(table.unpack(k, 2)) })
			end
			tracks[ref.Value] = track
		else
			warn("[Keyframe Animator] Skipped a saved track whose object is gone or whose data is unreadable.")
		end
	end
end

local function drawPlayhead()
	playhead.Position = UDim2.fromScale(now / length, 0)
	timeLabel.Text = string.format("%.2fs / %.2fs", now, length)
end

local function drawMarkers()
	markers:ClearAllChildren()
	local seen = {}
	for _, track in pairs(tracks) do
		for _, k in ipairs(track.keys) do
			if not seen[k.t] and k.t <= length then
				seen[k.t] = true
				new("Frame", {
					Size = UDim2.fromOffset(8, 8),
					AnchorPoint = Vector2.new(0.5, 0.5),
					Position = UDim2.fromScale(k.t / length, 0.5),
					Rotation = 45,
					BackgroundColor3 = Color3.fromRGB(255, 200, 60),
					BorderSizePixel = 0,
					ZIndex = 2,
					Parent = markers,
				})
			end
		end
	end
end

local function setPlaying(on)
	playing = on
	playBtn.Text = on and "Stop" or "Play"
end

local function setTime(t)
	now = math.clamp(math.floor(t * FPS + 0.5) / FPS, 0, length)
	applyPose()
	drawPlayhead()
end

local function resetPose()
	setPlaying(false)
	for target, track in pairs(tracks) do
		if target.Parent then
			write(target, track.rest)
		end
	end
	ChangeHistoryService:SetWaypoint("Keyframe Animator: reset pose")
end

addBtn.Activated:Connect(function()
	local added = false
	for _, inst in ipairs(Selection:Get()) do
		-- A part in a rig is keyed by its joint: moving the part itself would drag the whole rig.
		local target = inst:IsA("BasePart") and jointFor(inst) or inst
		if target:IsA("Motor6D") or target:IsA("BasePart") or target:IsA("Model") then
			local track = tracks[target]
			if not track then
				track = { keys = {}, rest = read(target) }
				tracks[target] = track
			end
			Timeline.setKey(track.keys, now, read(target))
			added = true
		end
	end
	if not added then
		warn("[Keyframe Animator] Select a Part, Model or rig part, pose it, then press Add Key.")
	end
	drawMarkers()
	save()
end)

playBtn.Activated:Connect(function()
	setPlaying(not playing)
end)

resetBtn.Activated:Connect(resetPose)

clearBtn.Activated:Connect(function()
	resetPose()
	tracks = {}
	drawMarkers()
	save()
end)

-- Builds one looping KeyframeSequence per keyed rig and opens Roblox's upload dialog for them.
exportBtn.Activated:Connect(function()
	local rigs = {} -- [Model] = { [Motor6D] = track }
	for target, track in pairs(tracks) do
		local rig = target:IsA("Motor6D") and target.Parent and target:FindFirstAncestorOfClass("Model")
		if rig then
			rigs[rig] = rigs[rig] or {}
			rigs[rig][target] = track
		end
	end

	local folder = ServerStorage:FindFirstChild(EXPORTS) or new("Folder", { Name = EXPORTS, Parent = ServerStorage })
	local exported = {}
	for rig, joints in pairs(rigs) do
		local jointOf = {}
		for _, d in ipairs(rig:GetDescendants()) do
			if d:IsA("Motor6D") and d.Part1 then
				jointOf[d.Part1] = d
			end
		end

		local times, seen = {}, {}
		for _, track in pairs(joints) do
			for _, k in ipairs(track.keys) do
				if not seen[k.t] then
					seen[k.t] = true
					table.insert(times, k.t)
				end
			end
		end
		table.sort(times)
		if times[#times] < length then
			table.insert(times, length) -- hold the last pose to the end, matching playback here
		end

		local seq = new("KeyframeSequence", { Name = rig.Name, Loop = true, Priority = Enum.AnimationPriority.Action })
		for _, t in ipairs(times) do
			local keyframe = new("Keyframe", { Time = t, Parent = seq })
			local poses = {}
			-- Poses must nest like the rig: a part's pose sits inside the pose of the part its joint hangs from.
			local function poseFor(part)
				if not poses[part] then
					local joint = jointOf[part]
					local parentPose = if joint and joint.Part0 then poseFor(joint.Part0) else keyframe
					poses[part] = new("Pose", { Name = part.Name, Weight = 0, Parent = parentPose })
				end
				return poses[part]
			end
			for joint, track in pairs(joints) do
				local pose = poseFor(joint.Part1)
				pose.CFrame = valueAt(track, t)
				pose.Weight = 1
				pose.EasingStyle = Enum.PoseEasingStyle.Cubic
				pose.EasingDirection = Enum.PoseEasingDirection.InOut
			end
		end
		seq.Parent = folder
		table.insert(exported, seq)
	end

	if #exported == 0 then
		warn("[Keyframe Animator] Key at least one rig joint before exporting. Parts and Models are not exported.")
		return
	end
	Selection:Set(exported)
	plugin:SaveSelectedToRoblox()
end)

-- Rotate handles for posing rig joints.
local handles = new("ArcHandles", { Visible = false, Parent = CoreGui })
local handleJoint, dragJoint, dragStart

local function updateHandles()
	local sel = Selection:Get()
	local part = #sel == 1 and sel[1]:IsA("BasePart") and sel[1]
	handleJoint = widget.Enabled and part and jointFor(part) or nil
	handles.Adornee = handleJoint and part or nil
	handles.Visible = handleJoint ~= nil
end
Selection.SelectionChanged:Connect(updateHandles)

handles.MouseButton1Down:Connect(function()
	setPlaying(false)
	dragJoint, dragStart = handleJoint, handleJoint and handleJoint.Transform
end)
handles.MouseDrag:Connect(function(axis, angle)
	if dragJoint then
		-- The handle axis is in the part's space; Transform rotates in the joint's (C1) space.
		local jointAxis = dragJoint.C1:VectorToObjectSpace(Vector3.FromAxis(axis))
		dragJoint.Transform = dragStart * CFrame.fromAxisAngle(jointAxis, angle)
	end
end)
handles.MouseButton1Up:Connect(function()
	dragJoint = nil
end)

lengthBox.FocusLost:Connect(function()
	local n = tonumber(lengthBox.Text)
	if n and n > 0 then
		length = n
		setTime(math.min(now, length))
		drawMarkers()
		save()
	end
	lengthBox.Text = tostring(length)
end)

local dragging = false
local function scrubTo(x)
	setTime((x - bar.AbsolutePosition.X) / bar.AbsoluteSize.X * length)
end
bar.InputBegan:Connect(function(input)
	if input.UserInputType == Enum.UserInputType.MouseButton1 then
		dragging = true
		setPlaying(false)
		scrubTo(input.Position.X)
	end
end)
bar.InputChanged:Connect(function(input)
	if dragging and input.UserInputType == Enum.UserInputType.MouseMovement then
		scrubTo(input.Position.X)
	end
end)
bar.InputEnded:Connect(function(input)
	if input.UserInputType == Enum.UserInputType.MouseButton1 then
		dragging = false
	end
end)

local heartbeat = RunService.Heartbeat:Connect(function(dt)
	if playing then
		now = (now + dt) % length
		applyPose()
		drawPlayhead()
	end
end)

toggle.Click:Connect(function()
	widget.Enabled = not widget.Enabled
end)
widget:GetPropertyChangedSignal("Enabled"):Connect(function()
	toggle:SetActive(widget.Enabled)
	if not widget.Enabled then
		setPlaying(false)
	end
	updateHandles()
end)

-- Put animated objects back where they started so a plugin reload never leaves the place mid-pose.
plugin.Unloading:Connect(function()
	heartbeat:Disconnect()
	handles:Destroy()
	resetPose()
end)

load()
lengthBox.Text = tostring(length)
drawMarkers()
drawPlayhead()
