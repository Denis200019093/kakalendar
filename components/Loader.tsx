// Full-screen loading screen. Follows the phone's dark mode (the app itself stays light).
export default function Loader({ hidden = false }: { hidden?: boolean }) {
  return (
    <div className={`loader ${hidden ? "hidden" : ""}`} role="status" aria-label="Завантаження" aria-hidden={hidden}>
      <div className="loader-poop">💩</div>
      <div className="loader-shadow" />
      <div className="loader-dots">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}
