# 🎄 Physics Formula Christmas Tree

Grow a glowing Christmas tree in your browser with a single `index.html` file. On a snowy winter night, **34 handwritten physics formulas** twinkle like stars.

A little golden star rises from the base of the tree, tracing a spiral of mint-green light. The formulas light up one row at a time, from bottom to top. All the formulas in each of the 15 rows appear together before the next row begins to glow.

At the 8-second mark, the star reaches the top and bursts into light above `E = mc²`. The whole tree stays lit as the stars twinkle and snow drifts down.

---

## ✨ Quick start and controls

1. Download [`index.html`](index.html) and open it in a desktop browser. If you used **Download ZIP**, unzip the archive first.
2. **Enjoy the animation offline.** The file includes all the styles, JavaScript, and Canvas paths for the handwritten symbols. It needs no external dependencies, internet connection, or local setup. It loads no external images and makes no network requests.

| Control or setting | What happens |
| :--- | :--- |
| **Click the animation** or press **`Space`** | Pause or resume playback. |
| Press **`R`** | Watch the tree grow again from the beginning. |
| Append **`?t=8.3`** to the URL | Freeze the animation at 8.3 seconds, just as the star flares at the top. |
| Turn on **Reduce Motion** in your system settings | The animation opens paused on the fully lit tree. Click or tap to resume, or press `R` to watch it grow. |

---

## 🎨 Make it your own

Open `index.html` in any text editor.

- **Colors** — Search for `palette` to change the formula colors. For the spiral ribbon, edit the two colors in `strokePiece`. For the star, look for `const amber` and the `facets` array in `crown`.
- **Formulas and layout** — Search for `const rows`. Each row starts with four numbers in the order `[y position, font size, maximum row width, gap between formulas]`. The animation centers each row horizontally and scales it down proportionally if it exceeds the maximum width.
- **Formula syntax**
  - **Color individual symbols** — `[G('E'), '=', M('m'), 'c^2']` draws a gold `E` and a mint-green `m`.
  - **Superscripts, subscripts, and fractions** — Use `^2` for a superscript, `_0` for a subscript, and `F('mv^2', '2')` to draw a fraction with mv² above the line and 2 below it.
- **Lettering and spacing** — Each built-in symbol is a hand-drawn Canvas path. The layout uses the browser’s text measurements, so spacing may vary slightly across devices. If you add a symbol without a built-in path, the browser falls back to a font on your device.

---

## 🎬 Export a video and cover image (optional)

Skip this section if you only want to watch the animation. The included script renders the browser animation frame by frame to create a portrait video and a cover image offline.

### Requirements

- **Node.js** with the `playwright` package and a compatible **Chromium** browser. Set `CHROME_PATH` to the browser executable if needed.
- **FFmpeg** with the `libx264` encoder. Add FFmpeg to your `PATH` or set `FFMPEG_PATH` to its executable.

### Commands

Run these commands from the repository root. Use empty output directories if possible. If either the video or the cover image already exists, the `film` command stops without overwriting it.

```bash
# 1. Test controls, viewport sizes, the fully lit tree, and glyphs offline.
#    Save preview frames for inspection.
node render.cjs preview ./preview

# 2. Render the same animation timeline to an MP4 video and a PNG cover.
node render.cjs film ./output
```

**Output** — The `film` command creates a silent **12-second H.264 MP4** at **1080 × 1440** and **30 fps**, plus a **PNG cover** captured at **8.3 seconds**. The fully grown tree keeps twinkling for the final four seconds, right up to the last frame.

---

## 📜 Credits and license

- A reference screenshot of a Christmas tree made of physics formulas inspired the composition. The spiral of starlight and falling snow also draw inspiration from [Lucy409’s Frozen Crystal Christmas Tree](https://github.com/Lucy409/christmas-tree).
- The Canvas drawing code and handwritten formula strokes were created independently for this project. The source code is available under the [MIT License](https://github.com/zoeyzheng0122/physics-christmas-tree/blob/main/LICENSE).
