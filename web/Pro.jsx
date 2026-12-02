import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { ProFooter } from './ProFooter.jsx'
import './pro.css'

const themes = [
  ['pro-lighthouse', 'Lighthouse Through the Storm', 'A lighthouse beam above a stormy blue sea'],
  ['pro-glasshouse', 'Glasshouse in the Rain', 'A glowing glass conservatory in a rainforest at night'],
  ['pro-aurora', 'Aurora Lake', 'An aurora reflected in an alpine lake'],
  ['karst-lake-temple', 'Karst Lake Temple', 'A pavilion beside a lake framed by karst mountains'],
  ['castle-at-blue-hour', 'Castle at Blue Hour', 'A softly lit castle and fountain at dusk'],
  ['roofs-in-the-clouds', 'Roofs in the Clouds', 'Terracotta roofs overlooking a misty valley'],
  ['stone-village-square', 'Stone Village Square', 'A sunlit square lined with stone houses'],
].map(([id, title, alt]) => ({
  id, title, alt,
  preview: '/pro-previews/' + id + '.webp',
  thumbnail: '/backgrounds/thumbs/' + id + '.webp',
}))

const offsetIndex = (index, offset) => (index + offset + themes.length) % themes.length

const plans = [
  { name: 'Annual', price: '$14.99', period: '/ year', billing: 'Renews annually until canceled' },
  { name: 'Lifetime', price: '$39.99', billing: 'One-time payment' },
]

function CarouselArrows({ onMove }) {
  return <>
    <button type="button" className="pro-carousel-arrow pro-carousel-prev" aria-label="Previous theme" onClick={() => onMove(-1)}>
      <ChevronLeft size={22} aria-hidden="true" />
    </button>
    <button type="button" className="pro-carousel-arrow pro-carousel-next" aria-label="Next theme" onClick={() => onMove(1)}>
      <ChevronRight size={22} aria-hidden="true" />
    </button>
  </>
}

function PreviewArtwork({ theme, className = '' }) {
  const [fallback, setFallback] = useState(false)
  return <img className={className} src={fallback ? theme.thumbnail : theme.preview}
    alt={theme.alt} width="1200" height="676" onError={fallback ? undefined : () => setFallback(true)} />
}

export default function Pro() {
  const [view, setView] = useState(null)
  const [index, setIndex] = useState(1)
  const dialog = useRef(null)
  const filmstrip = useRef(null)
  const open = view !== null
  const preview = view?.kind === 'art'
  const theme = themes[index]
  const previous = themes[offsetIndex(index, -1)]
  const next = themes[offsetIndex(index, 1)]

  useEffect(() => {
    document.title = 'Mango PRO · Theme Library and Pricing'
  }, [])

  useEffect(() => {
    if (open) dialog.current.showModal()
  }, [open])

  useEffect(() => {
    const strip = filmstrip.current
    const selected = strip?.querySelector('[aria-current="true"]')
    if (!selected) return
    const left = selected.offsetLeft
    const right = left + selected.offsetWidth
    if (left < strip.scrollLeft) strip.scrollLeft = left
    else if (right > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = right - strip.clientWidth
  }, [index, preview])

  const openArt = () => setView({ kind: 'art' })
  const moveArt = (direction) => setIndex((current) => offsetIndex(current, direction))
  function handleCarouselKeys(event) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    moveArt(event.key === 'ArrowLeft' ? -1 : 1)
  }

  return <div className="pro-page">
    <a className="skip-link" href="#pro-content">Skip to content</a>
    <header className="pro-header">
      <div className="pro-width pro-header-inner">
        <a className="pro-brand" href="/pro"><img src="/icons/icon-48.png" alt="" width="38" height="38" /> Mango PRO</a>
        <nav className="pro-nav" aria-label="Mango PRO">
          <a href="#themes">Theme Library</a>
          <a href="#pricing">Pricing</a>
        </nav>
      </div>
    </header>

    <main id="pro-content" className="pro-width">
      <section className="pro-hero" id="themes" aria-labelledby="pro-title">
        <div className="pro-intro">
          <h1 id="pro-title">Unlock the entire PRO theme library</h1>
          <button className="pro-button" type="button" onClick={openArt}>
            Explore PRO themes <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="pro-art" aria-label="Featured theme carousel" role="group" onKeyDown={handleCarouselKeys}>
          <div className="pro-carousel-track">
            <img className="pro-carousel-peek" src={previous.thumbnail} alt="" width="480" height="271" />
            <button className="pro-art-card" type="button" onClick={openArt} aria-label={`Preview ${theme.title}`}>
              <PreviewArtwork key={theme.id} theme={theme} />
            </button>
            <img className="pro-carousel-peek" src={next.thumbnail} alt="" width="480" height="271" />
            <CarouselArrows onMove={moveArt} />
          </div>
          <div className="pro-carousel-caption">
            <strong aria-live={preview ? 'off' : 'polite'}>{theme.title}</strong>
            <div className="pro-carousel-dots" role="group" aria-label="Choose a featured theme">
              {themes.map((item, position) => <button key={item.id} type="button"
                aria-label={`Show ${item.title}`} aria-current={position === index ? 'true' : undefined}
                onClick={() => setIndex(position)} />)}
            </div>
            <span className="pro-carousel-count">{index + 1} / {themes.length}</span>
          </div>
        </div>
      </section>

      <section className="pro-pricing" id="pricing" aria-labelledby="pro-pricing-title">
        <h2 id="pro-pricing-title">Choose your Mango PRO plan</h2>
        <p>Both plans include every PRO theme and its animations.</p>
        <div className="pro-plans">
          {plans.map((plan) => <article className="pro-plan" key={plan.name}>
            <h3>{plan.name}</h3>
            <p className="pro-price">{plan.price} {plan.period && <span>{plan.period}</span>}</p>
            <p className="pro-billing">{plan.billing}</p>
            <button className="pro-button" type="button" aria-describedby="pro-availability"
              onClick={() => setView({ kind: 'info', title: `${plan.name} PRO`,
                message: 'Checkout is not open yet. Pricing is proposed and no payment will be taken.' })}>
              Choose {plan.name}
            </button>
          </article>)}
        </div>
        <p className="pro-note" id="pro-availability">Proposed pricing in USD. Checkout is coming soon.</p>
      </section>
    </main>

    <ProFooter />

    <dialog className={`pro-dialog${preview ? ' pro-gallery' : ''}`} ref={dialog} aria-labelledby="pro-dialog-title"
      onClose={() => setView(null)}
      onKeyDown={preview ? handleCarouselKeys : undefined}>
      <div className="pro-dialog-header">
        <h2 id="pro-dialog-title" aria-live={preview ? 'polite' : undefined}>{preview ? theme.title : view?.title}</h2>
        {preview && <span className="pro-carousel-count pro-dialog-count">{index + 1} / {themes.length}</span>}
        <button type="button" className="pro-icon-button" aria-label="Close" onClick={() => dialog.current.close()}>
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      {preview ? <>
        <div className="pro-gallery-stage">
          <PreviewArtwork key={theme.id} theme={theme} className="pro-preview-image" />
          <CarouselArrows onMove={moveArt} />
        </div>
        <div className="pro-gallery-thumbnails" ref={filmstrip} role="group" aria-label="Choose a theme to preview">
          {themes.map((item, position) => <button key={item.id} type="button"
            aria-label={`Show ${item.title}`} aria-current={position === index ? 'true' : undefined}
            onClick={() => setIndex(position)}>
            <img src={item.thumbnail} alt="" width="480" height="271" />
          </button>)}
        </div>
      </> : view?.kind === 'info' && <p>{view.message}</p>}
    </dialog>
  </div>
}
