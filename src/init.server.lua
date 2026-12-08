-- Keyframe Animator: key Parts and Models on a timeline, then scrub or play them back in Studio.
local ChangeHistoryService = game:GetService("ChangeHistoryService")
local RunService = game:GetService("RunService")
local Selection = game:GetService("Selection")
local TweenService = game:GetService("TweenService")

local Timeline = require(script.Timeline)

local FPS = 30 -- keys snap to whole frames

local tracks = {} -- [BasePart | Model] = { keys = { {t, value = CFrame} }, rest = CFrame }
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

local function applyPose()
	for inst, track in pairs(tracks) do
		if inst.Parent then
			local a, b, alpha = Timeline.sample(track.keys, now)
			if a then
				inst:PivotTo(a:Lerp(b, TweenService:GetValue(alpha, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut)))
			end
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
	for inst, track in pairs(tracks) do
		if inst.Parent then
			inst:PivotTo(track.rest)
		end
	end
	ChangeHistoryService:SetWaypoint("Keyframe Animator: reset pose")
end

addBtn.Activated:Connect(function()
	local added = false
	for _, inst in ipairs(Selection:Get()) do
		if inst:IsA("BasePart") or inst:IsA("Model") then
			local track = tracks[inst]
			if not track then
				track = { keys = {}, rest = inst:GetPivot() }
				tracks[inst] = track
			end
			Timeline.setKey(track.keys, now, inst:GetPivot())
			added = true
		end
	end
	if not added then
		warn("[Keyframe Animator] Select a Part or Model, move it, then press Add Key.")
	end
	drawMarkers()
end)

playBtn.Activated:Connect(function()
	setPlaying(not playing)
end)

resetBtn.Activated:Connect(resetPose)

clearBtn.Activated:Connect(function()
	resetPose()
	tracks = {}
	drawMarkers()
end)

lengthBox.FocusLost:Connect(function()
	local n = tonumber(lengthBox.Text)
	if n and n > 0 then
		length = n
		setTime(math.min(now, length))
		drawMarkers()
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
end)

-- Put animated objects back where they started so a plugin reload never leaves the place mid-pose.
plugin.Unloading:Connect(function()
	heartbeat:Disconnect()
	resetPose()
end)

drawPlayhead()
