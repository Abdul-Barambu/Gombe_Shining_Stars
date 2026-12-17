export const SECTIONS = ['Nursery', 'Primary', 'Junior Secondary', 'Senior Secondary']

export default function Sections({ onPick }) {
  return <div className="row">{SECTIONS.map((s) => <button className="tile" key={s} onClick={() => onPick(s)}>{s}</button>)}</div>
}
