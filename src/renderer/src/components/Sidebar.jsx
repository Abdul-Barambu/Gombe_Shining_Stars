export default function Sidebar({ items, current, onPick, logo, name }) {
  return (
    <nav>
      {logo && <img className="crest" src={logo} alt="School logo" />}
      <strong>{name}</strong>
      {items.map((i) => (
        <button key={i} className={i === current ? 'on' : ''} onClick={() => onPick(i)}>{i}</button>
      ))}
    </nav>
  )
}
