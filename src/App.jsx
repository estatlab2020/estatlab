import { useEffect, useState } from 'react'
import learnerPerson from './assets/learner-person.png'
import './App.css'

const offers = [
  {
    title: 'EstatLab સાથે Join કરો',
    price: 'Learn',
    sub: '· Grow',
    billing: 'Practical training સાથે તમારી sales confidence વધારવા માટે',
    button: 'હમણા Join કરો',
    items: [
      'Complete real estate sales framework',
      'Communication અને confidence training',
      'Buyer psychology practical exercises',
      'Real role-play અને deal practice',
      'Structured learning for beginners અને professionals',
      'EstatLab instant learning access',
    ],
  },
  {
    title: 'Free Guidance Call',
    price: 'The',
    sub: 'Next Step',
    billing: 'તમારું learning goal discuss કરવા માટે એક guided call',
    button: 'Call Book કરો',
    items: [
      'Free 1:1 guidance session',
      'તમે હવે ક્યાં stand કરો છો',
      'તમારી biggest sales challenge',
      'તમારા માટે સારો learning direction',
      'EstatLab તમારી જરૂરિયાત મુજબ fit છે કે નહીં',
      'તમારી convenience મુજબ time choose કરો',
    ],
  },
]

function LogoMark() {
  return (
    <img
      className="logo-mark"
      src="/estatlab_wordmark_reversed_white-green.png"
      alt="estatelab"
    />
  )
}

function OfferCard({ offer }) {
  return (
    <article className={`offer-card ${offer.title === 'EstatLab સાથે Join કરો' ? 'join-card' : 'call-card'}`}>
      <h3>{offer.title}</h3>
      <div className="offer-price">
        <strong>{offer.price}</strong>
        {offer.sub && <span>{offer.sub}</span>}
      </div>
      <ul>
        {offer.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p className="billing">{offer.billing}</p>
      <a className="outline-button" href="#contact">{offer.button}</a>
    </article>
  )
}

function GridDivider() {
  return (
    <div className="grid-divider" aria-hidden="true">
      <svg viewBox="0 0 24 700" preserveAspectRatio="none">
        <path d="M12 0 C1 42 23 84 10 126 C-1 168 23 210 11 252 C0 294 24 336 12 378 C1 420 23 462 10 504 C-1 546 23 588 12 630 C2 666 20 688 12 700" />
      </svg>
    </div>
  )
}

function App() {
  const [showMobileJoin, setShowMobileJoin] = useState(false)

  useEffect(() => {
    const elements = document.querySelectorAll('[data-reveal], .hero-section')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
          } else {
            entry.target.classList.remove('is-visible')
          }
        })
      },
      { threshold: 0.12 }
    )

    elements.forEach((element) => observer.observe(element))

    const firstJoin = document.querySelector('#contact .join-card .outline-button')
    const closingOffers = document.querySelector('.closing-offers')
    let firstJoinPassed = false

    const firstJoinObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          firstJoinPassed = false
          setShowMobileJoin(false)
        } else if (entry.boundingClientRect.top < 0) {
          firstJoinPassed = true
          setShowMobileJoin(true)
        }
      },
      { threshold: 0.2 }
    )

    const closingObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShowMobileJoin(false)
        } else if (firstJoinPassed) {
          setShowMobileJoin(true)
        }
      },
      { threshold: 0.08 }
    )

    if (firstJoin) firstJoinObserver.observe(firstJoin)
    if (closingOffers) closingObserver.observe(closingOffers)

    return () => {
      observer.disconnect()
      firstJoinObserver.disconnect()
      closingObserver.disconnect()
    }
  }, [])

  return (
    <main>
      <section className="hero-section is-visible">
        <div className="hero-glow" />
        <div className="hero-building-lines" aria-hidden="true">
          <svg viewBox="0 0 920 850" preserveAspectRatio="xMidYMid slice">
            <g className="building building-left">
              <path d="M40 850V570L210 500V850M210 500V330L330 280V850M330 280V150L430 120V850" />
              <path d="M72 850V620H178V850M238 850V390H302V850M360 850V220H402V850" />
              <path d="M72 620H178M72 680H178M72 740H178M238 390H302M238 455H302M238 520H302M238 585H302M238 650H302M360 220H402M360 300H402M360 380H402M360 460H402M360 540H402M360 620H402" />
            </g>
            <g className="building building-right">
              <path d="M880 850V520L730 455V850M730 455V300L610 250V850M610 250V110L520 82V850" />
              <path d="M848 850V565H748V850M702 850V360H638V850M580 850V198H548V850" />
              <path d="M748 565H848M748 625H848M748 685H848M748 745H848M638 360H702M638 425H702M638 490H702M638 555H702M638 620H702M638 685H702M548 198H580M548 278H580M548 358H580M548 438H580M548 518H580M548 598H580" />
            </g>
          </svg>
        </div>
        <header className="brand">
          <LogoMark />
        </header>

        <h2 className="hero-copy">
          REAL ESTATE SALES<br />
          <em><span className="smartly-highlight">SMARTLY</span> શીખો</em>
        </h2>
        <div className="hero-price">Test. Learn. Own.</div>
        <div className="founder-names">
          <span>PRACTICAL LEARNING</span>
          <b>·</b>
          <span>REAL SALES SKILLS</span>
        </div>
        <p className="watch-label">EstatLab સાથે sales journey explore કરો.</p>
        <div className="video-frame">
          <div className="video-inner">
            <iframe
              src="https://www.youtube-nocookie.com/embed/ADX5Byh6he0?autoplay=1&loop=1&playlist=ADX5Byh6he0&controls=1&modestbranding=1&rel=0&playsinline=1"
              title="YouTube video player"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </div>
      </section>

      <section className="offers-section" id="contact" data-reveal>
        <div className="offers-grid">
          {offers.map((offer) => <OfferCard key={offer.title} offer={offer} />)}
          <GridDivider />
        </div>
      </section>

      <section className="founders-section" data-reveal>
        <h2>WHAT YOU'LL <em>MASTER</em></h2>
        <div className="founders-grid">
          <article>
            <div className="master-icon" aria-hidden="true">
              <svg viewBox="0 0 64 64">
                <path d="M12 48V32l20-10 20 10v16" />
                <path d="M20 48V35h24v13M32 22V10M24 14h16" />
                <circle cx="32" cy="32" r="4" />
              </svg>
            </div>
            <h3>SALES PROCESS</h3>
            <span>STRUCTURED TRAINING</span>
            <p>Lead generation થી closing સુધી complete real estate sales process systematic રીતે learn કરો અને daily practice કરો.</p>
          </article>
          <article>
            <div className="master-icon" aria-hidden="true">
              <svg viewBox="0 0 64 64">
                <path d="M10 18h44v28H32l-10 8v-8H10z" />
                <path d="M20 29h24M20 37h16" />
                <circle cx="48" cy="14" r="6" />
              </svg>
            </div>
            <h3>COMMUNICATION</h3>
            <span>BUYER PSYCHOLOGY</span>
            <p>Buyer behavior સમજતા communication improve કરો, objections handle કરો અને confident સાથે relationships build કરો.</p>
          </article>
        </div>
        <a className="outline-button founders-button" href="#testimonial">
          <strong>EstatLab Learning</strong>
        </a>
      </section>

      <section className="testimonial-section" id="testimonial" data-reveal>
        <h2>LEARNER <em>STORY</em></h2>
        <div className="testimonial-card">
          <div className="testimonial-video">
            <img className="testimonial-subject" src={learnerPerson} alt="EstatLab learner" />
            <div className="testimonial-person">
              <span>ESTATLAB</span>
              <small>LEARNING JOURNEY</small>
            </div>
          </div>
          <h3>Test. Learn. Own.</h3>
        </div>
      </section>

      <section className="receipts-section" data-reveal>
        <header>
          <p>The learning journey</p>
          <h2>Practice. Improve. <em>Own.</em></h2>
          <small>Structured skills for real estate sales professionals.</small>
        </header>
        <div className="receipt-grid">
          <div className="receipt payout">
            <span>COMMUNICATION</span>
            <strong>Clear</strong>
            <small>બધું confidently explain કરો</small>
          </div>
          <div className="receipt deals">
            <span>SALES SKILLS</span>
            <b>Prospect</b>
            <b>Connect</b>
            <b>Close</b>
          </div>
          <div className="receipt performance">
            <span>YOUR GROWTH</span>
            <ol>
              <li><b>Practice</b><strong>Daily</strong></li>
              <li><b>Review</b><strong>Weekly</strong></li>
              <li><b>Improve</b><strong>Always</strong></li>
            </ol>
          </div>
          <div className="receipt tracker">
            <span>Progress tracker</span>
            <div className="bars"><i /><i /><i /><i /><i /></div>
          </div>
          <div className="receipt dm">
            <span>BUYER CONVERSATION</span>
            <p>“મારી needs સમજીને સાચું solution બતાવો.”</p>
          </div>
          <div className="receipt dm">
            <span>PROFESSIONAL FOLLOW-UP</span>
            <p>“Perfect timing! અમારું next step schedule કરીએ.”</p>
          </div>
        </div>
      </section>

      <section className="offers-section closing-offers" data-reveal>
        <div className="offers-grid">
          {offers.map((offer) => <OfferCard key={offer.title} offer={offer} />)}
          <GridDivider />
        </div>
      </section>

      <a
        className={`mobile-sticky-join ${showMobileJoin ? 'is-visible' : ''}`}
        href="#contact"
      >
        Join EstatLab
      </a>

      <footer>
        <LogoMark />
        <p>EstatLab એક practical real estate sales education platform છે — structured learning, practical exercises અને industry-oriented training દ્વારા communication, buyer psychology અને complete sales process develop કરવા માટે.</p>
        <small>© 2026 EstatLab. All rights reserved.</small>
      </footer>
    </main>
  )
}

export default App
