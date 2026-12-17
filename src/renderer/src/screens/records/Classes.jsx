export default function Classes({ list, onPick }) {
  if (!list.length) return <p>No classes yet. Add them in Settings, under Manage classes.</p>
  return <div className="row">{list.map((c) => <button className="tile" key={c.id} onClick={() => onPick(c)}>{c.name}</button>)}</div>
}
