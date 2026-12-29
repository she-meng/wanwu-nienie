# 万物皆可捏

按住冰封铃兰，听冰壳一点点裂开。等花瓣露出来，双指拉长软馅，松手看看它留下的形状，再把它对折揉回去。

![冰封铃兰从破壳、拉伸到对折的四个瞬间](docs/preview.png)

**马上玩**　下载 [index.html](index.html) 并用浏览器打开。音效和图像都在这一个文件里，断网也能玩。手机上建议竖屏操作，电脑上可以用鼠标拖动。

## 试试这几种手感

- **冰封铃兰**　按住冰壳，沿着裂缝往外滑。想直接揉软馅，可以点「一键捏碎」。
- **奶香莲蓬**　轻按让莲子滚出来，再戳一戳单颗莲子。
- **琥珀蜂巢蜜**　逐格按开蜂巢，抬手看蜂蜜拉丝。

「图鉴」里共有 **13 款**。在「调配」中可以改变外壳、厚度、内馅、夹心、包装和爆浆量。调配结果会保留到本次页面关闭或刷新。

| 操作 | 触屏或鼠标 | 键盘 |
| --- | --- | --- |
| 破壳 | 按住或划过 | 按住空格 |
| 揉捏 | 拖动软馅，触屏可双指拉伸 | 空格按压 |
| 对折 | 破壳后点「对折软馅」 | |
| 切换款式 | 左右箭头或图鉴 | ← / → |
| 重置当前款 | 点「重置」 | R |
| 开关音效 | 点扬声器 | M |

## 从源码构建

仅需 Python 3.9 或更高版本的标准库。修改 `src/` 或 `assets/` 后，在仓库根目录运行下列命令。

```sh
python build.py           # 重新生成 index.html
python build.py --check   # 检查源码和已提交的 HTML 是否一致，不写文件
python build.py --zip     # 同时生成 dist/wanwu-nienie.zip
```

ZIP 根目录只包含 `index.html`。构建时会检查音频格式和互动空间包体大小。根目录的 HTML 是生成文件，直接修改它会在下次构建时被覆盖。

## 修改手感

| 想改什么 | 从这里开始 |
| --- | --- |
| 物件、图集坐标、配色与预设 | [models.js](src/models.js) 和 [gallery.js](src/gallery.js) |
| 哪里开裂、按多久会破 | [partition.js](src/partition.js) 和 [crush.js](src/crush.js) |
| 软馅的拉伸、松手留形和对折 | [putty.js](src/putty.js) 的 `relax`、`advanceGel` 和 [crush.js](src/crush.js) 的 `clutch` |
| 触控、手势和快捷键 | [controller.js](src/controller.js) 和 [buttons.js](src/buttons.js) |
| 音效的切片、音高和左右声像 | [sound.js](src/sound.js) |
| 小屏布局和控件样式 | [layout.html](src/layout.html) 和 [style.css](src/style.css) |

例如，想让冰封铃兰更容易裂开，可以在 [gallery.js](src/gallery.js) 里把它的 `rate` 从 `1` 调到 `1.2`，重新构建后按住冰壳比较。每款物件的参数独立。

图像用 Canvas 和 WebGL 绘制，WebGL 不可用时会切换到 Canvas 2D。六张 WebP 图集包含 AI 辅助生成的美术素材。三段 WAV 用于破裂与揉捏音效，采用 24 kHz、16 位单声道 PCM 和 44 字节文件头。

## 可选的浏览器测试

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/smoke.py
```

测试在离线页面中运行，覆盖 13 款物件的破壳、软馅对折、双指拉伸留形、调配、重置和不同屏宽，分别检查默认渲染与禁用 WebGL 的路径。已安装 Chrome 时也可以设置环境变量 `BROWSER_CHANNEL=chrome` 使用本机浏览器。

## 许可

本项目采用 [MIT 许可证](LICENSE)。
