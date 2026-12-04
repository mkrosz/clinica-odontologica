import { useState } from 'react';
import { galleryCases } from '../data/content.js';

// Comparador antes/depois: a imagem "depois" fica por cima e é recortada
// conforme o valor do slider (input range, acessível por teclado, toque e mouse).
function BeforeAfter({ item }) {
  const [position, setPosition] = useState(50);
  const inputId = `slider-${item.id}`;

  return (
    <figure className="gallery-card">
      <div className="compare">
        <img
          className="compare-img"
          src={item.beforeUrl}
          alt={`Antes: ${item.alt}`}
          loading="lazy"
          draggable="false"
        />
        <img
          className="compare-img compare-after"
          src={item.afterUrl}
          alt={`Depois: ${item.alt}`}
          loading="lazy"
          draggable="false"
          style={{ clipPath: `inset(0 0 0 ${position}%)` }}
        />
        <div
          className="compare-divider"
          style={{ left: `${position}%` }}
          aria-hidden="true"
        />
        <span className="compare-label compare-label-before" aria-hidden="true">
          Antes
        </span>
        <span className="compare-label compare-label-after" aria-hidden="true">
          Depois
        </span>
      </div>
      <label className="compare-slider-label" htmlFor={inputId}>
        Arraste para comparar antes e depois: {item.procedure}
      </label>
      <input
        id={inputId}
        className="compare-slider"
        type="range"
        min="0"
        max="100"
        step="1"
        value={position}
        onChange={(e) => setPosition(Number(e.target.value))}
        aria-valuetext={`${position}% antes`}
      />
      <figcaption>
        <strong>{item.procedure}</strong>
        <span className="gallery-caption">{item.caption}</span>
      </figcaption>
    </figure>
  );
}

export default function Gallery() {
  return (
    <section id="galeria" className="section gallery" aria-labelledby="galeria-titulo">
      <div className="container">
        <h2 id="galeria-titulo">Casos antes e depois</h2>
        <p className="section-intro">
          Veja exemplos de restaurações realizadas. Os resultados podem variar de
          paciente para paciente.
        </p>
        <div className="gallery-grid">
          {galleryCases.map((item) => (
            <BeforeAfter key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
