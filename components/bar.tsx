/* Right, asked a person, wrong. Always with words beside the color. */
export function ScoreBar({ right, asked, wrong }: { right: number; asked: number; wrong: number }) {
  const parts = [["right", right, "right"], ["asked", asked, "sent to a person"], ["wrong", wrong, "wrong"]] as const;
  return (
    <div className="score">
      <div className="score-bar" aria-hidden="true">{parts.map(([k, n]) => n > 0 && <i key={k} className={k} style={{ flexGrow: n }} />)}</div>
      <ul>{parts.map(([k, n, t]) => <li key={k}><i className={k} aria-hidden="true" /><b>{n}</b> {t}</li>)}</ul>
    </div>
  );
}
