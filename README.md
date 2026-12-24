# My Schedule

An Android app for creating weekly schedule images, made for streamers and content creators.

Made by **Ko_Tetsoe**

## Features

- Version 2.0: menus arranged like a design editor (Design, Schedule, Photo, Text, Decor, Background, Color, Move)
- Layout adapts to phones, tablets and desktops, portrait or landscape
- Hundreds of ready-made designs, grouped by layout with color and style variants
- Guided tutorial
- Web version for Android, iOS and desktop (installable, works offline)
- Upload your own background, or start from a blank canvas
- Character photo with drag and pinch to zoom
- Streaming platform logo stickers, movable built-in decorations and arrow buttons
- Stickers, shapes, text and ready backgrounds
- Custom colors, including hex codes
- Fill dates for this week or next week
- Save to the gallery or share directly
- English and Indonesian, light and dark theme

## Download

Get the APK from the [Releases](../../releases) page. Requires Android 7.0 or newer.

## Project structure

```
app/src/main/
├── java/              Android WebView wrapper
└── assets/
    ├── index.html     Page layout
    ├── css/           Styles
    ├── js/            App logic, designs and decorations
    ├── backgrounds/   Ready-made backgrounds
    └── img/           Images
```

## Build

Open the project in Android Studio, then choose **Build > Build APK(s)**.

## License

Source code is released under the [MIT License](LICENSE). Fonts are covered by their own licenses, see [licenses](licenses/FONTS.md).
