// Tiled poop-emoji pattern behind the whole app, like a phone wallpaper.
const tile = `<svg xmlns='http://www.w3.org/2000/svg' width='280' height='280' viewBox='0 0 280 280'>
<g font-family='Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif'>
<text x='18' y='68' font-size='50' transform='rotate(-16 43 50)'>💩</text>
<text x='168' y='54' font-size='38' transform='rotate(14 187 41)'>💩</text>
<text x='100' y='150' font-size='60' transform='rotate(8 130 130)'>💩</text>
<text x='218' y='168' font-size='42' transform='rotate(-22 239 153)'>💩</text>
<text x='12' y='214' font-size='40' transform='rotate(20 32 200)'>💩</text>
<text x='150' y='262' font-size='48' transform='rotate(-8 174 245)'>💩</text>
</g></svg>`;

export const wallpaperUrl = `url("data:image/svg+xml,${encodeURIComponent(tile)}")`;

export default function Wallpaper() {
  return <div className="wallpaper" aria-hidden style={{ backgroundImage: wallpaperUrl }} />;
}
