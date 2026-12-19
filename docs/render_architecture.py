from PIL import Image, ImageDraw, ImageFont

WIDTH, HEIGHT = 1600, 1000
image = Image.new("RGB", (WIDTH, HEIGHT), "#f6f7fb")
draw = ImageDraw.Draw(image)

try:
    title_font = ImageFont.truetype("DejaVuSans-Bold.ttf", 46)
    heading_font = ImageFont.truetype("DejaVuSans-Bold.ttf", 27)
    body_font = ImageFont.truetype("DejaVuSans.ttf", 21)
    small_font = ImageFont.truetype("DejaVuSans.ttf", 17)
except OSError:
    title_font = heading_font = body_font = small_font = ImageFont.load_default()

ink = "#292a40"
muted = "#73758a"
purple = "#6d5ef4"
teal = "#20a987"
orange = "#e99437"
blue = "#448bd8"


def rounded_box(box, fill, outline="#e5e6ef", radius=22, width=2):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def centered_text(box, lines, font, fill=ink, gap=9):
    left, top, right, bottom = box
    measurements = [draw.textbbox((0, 0), line, font=font) for line in lines]
    heights = [item[3] - item[1] for item in measurements]
    total = sum(heights) + gap * (len(lines) - 1)
    y = top + (bottom - top - total) / 2
    for line, bounds, height in zip(lines, measurements, heights):
        x = left + (right - left - (bounds[2] - bounds[0])) / 2
        draw.text((x, y), line, font=font, fill=fill)
        y += height + gap


def arrow(start, end, color="#a6a8b8", width=5):
    draw.line((start, end), fill=color, width=width)
    import math
    angle = math.atan2(end[1] - start[1], end[0] - start[0])
    size = 15
    points = [
        end,
        (end[0] - size * math.cos(angle - 0.55), end[1] - size * math.sin(angle - 0.55)),
        (end[0] - size * math.cos(angle + 0.55), end[1] - size * math.sin(angle + 0.55))
    ]
    draw.polygon(points, fill=color)


draw.text((90, 62), "MongoLens application architecture", font=title_font, fill=ink)
draw.text((93, 128), "Natural-language analytics, guarded execution, transparent results", font=body_font, fill=muted)

rounded_box((90, 220, 1510, 408), "#ffffff")
draw.rounded_rectangle((90, 220, 108, 408), radius=9, fill=purple)
centered_text((130, 240, 450, 385), ["CLIENT", "React + Vite + Tailwind", "Dataset workspace · query history", "Charts · insight · pipeline viewer"], heading_font, purple)
rounded_box((510, 252, 1080, 376), "#f4f2ff", outline="#e3e0ff", radius=17)
centered_text((525, 263, 1065, 365), ["Nginx serves the production UI", "and proxies /api to Express"], body_font)
rounded_box((1150, 252, 1475, 376), "#f4fbf8", outline="#d9efe5", radius=17)
centered_text((1160, 263, 1465, 365), ["Browser", "Upload CSV / JSON", "Ask a question"], body_font)
arrow((1080, 314), (1140, 314), purple)

rounded_box((90, 465, 1510, 760), "#ffffff")
draw.rounded_rectangle((90, 465, 108, 760), radius=9, fill=teal)
centered_text((125, 490, 355, 730), ["API + AGENT", "Node.js · Express", "Zod validation", "Multer uploads"], heading_font, teal)

nodes = [
    ((395, 535, 635, 682), "1  Inspect schema", "Metadata + sample rows"),
    ((680, 535, 920, 682), "2  Generate", "Gemini structured output"),
    ((965, 535, 1205, 682), "3  Guard + execute", "Allowlist · limit · retry"),
]
for box, heading, detail in nodes:
    rounded_box(box, "#fafaff", outline="#e8e7f2", radius=17)
    centered_text((box[0] + 8, box[1] + 12, box[2] - 8, box[1] + 70), [heading], body_font)
    centered_text((box[0] + 10, box[1] + 75, box[2] - 10, box[3] - 10), [detail], small_font, muted)
arrow((640, 608), (670, 608))
arrow((925, 608), (955, 608))

rounded_box((1230, 535, 1475, 682), "#fff9f0", outline="#f2e7d8", radius=17)
centered_text((1240, 545, 1465, 670), ["4  Synthesize", "Insight + chart config", "Save query session"], body_font, orange)
arrow((1210, 608), (1220, 608))
draw.arc((750, 480, 1015, 555), start=180, end=350, fill=orange, width=4)
draw.text((800, 475), "retry up to 3 attempts", font=small_font, fill=orange)

rounded_box((90, 815, 700, 950), "#ffffff", outline="#e2e8f4")
centered_text((105, 825, 685, 940), ["MONGODB", "Datasets + dynamic collections", "Dataset metadata + QuerySession history"], body_font, blue)
rounded_box((900, 815, 1510, 950), "#ffffff", outline="#f1e3cf")
centered_text((915, 825, 1495, 940), ["GOOGLE GEMINI", "Structured pipeline generation", "Concise natural-language insight"], body_font, orange)
arrow((520, 760), (430, 805), blue)
arrow((1100, 760), (1190, 805), orange)
draw.text((93, 970), "Read-only aggregation allowlist · recursive unsafe-operator rejection · max 500 rows", font=small_font, fill=muted)

image.save("docs/architecture.png", optimize=True)
print("Generated docs/architecture.png (1600x1000)")
