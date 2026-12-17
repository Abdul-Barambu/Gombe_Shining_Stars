export default function Arms({ cls, onPick }) {
  return <div className="row">{cls.arms.split(', ').map((a) => <button className="tile" key={a} onClick={() => onPick(a)}>{cls.name} {a}</button>)}</div>
}
