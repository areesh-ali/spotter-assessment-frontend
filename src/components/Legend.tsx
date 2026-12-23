import { LEVELS } from '../risk'

export default function Legend() {
  return (
    <div className="legend">
      <ul>
        {LEVELS.map((level) => (
          <li key={level.name}>
            <i className="swatch" style={{ background: level.color }} />
            {level.name}
          </li>
        ))}
      </ul>
      <p>Dots: risk when the truck arrives.</p>
      <p>Glow: corridor forecast at the slider time.</p>
      <p>Ring: selected truck at the slider time.</p>
    </div>
  )
}
