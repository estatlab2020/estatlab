import { useEffect, useRef, useState } from 'react'
import learnerPerson from './assets/learner-person.png'
import './App.css'

const coursePaymentUrl = 'https://u.payu.in/PAYUMN/qIkil7TYAdvA'
const googleSheetsEndpointUrl = import.meta.env.VITE_GOOGLE_APPS_SCRIPT_URL?.trim()
  || 'https://script.google.com/macros/s/AKfycbxj3yP-CD1H7YwiWTJvBNYMX3zMcdE7uIiLrn8gW7gJJsVoPc-w6I9h5Y4I-CbrNfzBwA/exec'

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
  const href = offer.title === 'EstatLab સાથે Join કરો' ? '#register' : '#register'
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
      <a className="outline-button" href={href}>{offer.button}</a>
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
  const [selectedPlan, setSelectedPlan] = useState('course')
  const [formMessage, setFormMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const registrationFrame = useRef(null)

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

  function handleRegistration(event) {
    event.preventDefault()
    const form = event.currentTarget
    const name = form.elements.name.value.trim()
    const phone = form.elements.phone.value.replace(/\D/g, '')

    if (!name) {
      setFormMessage('કૃપા કરીને તમારું નામ લખો.')
      form.elements.name.focus()
      return
    }
    if (phone.length !== 10) {
      setFormMessage('કૃપા કરીને 10-digit WhatsApp number લખો.')
      form.elements.phone.focus()
      return
    }

    let endpoint
    try {
      endpoint = new URL(googleSheetsEndpointUrl)
    } catch {
      setFormMessage('Google Sheets endpoint URL is invalid.')
      return
    }
    if (endpoint.protocol !== 'https:' || endpoint.hostname !== 'script.google.com') {
      setFormMessage('Google Sheets endpoint must be a secure Google Apps Script Web App URL.')
      return
    }

    const requestId = crypto.randomUUID()
    const submission = document.createElement('form')
    submission.method = 'POST'
    submission.action = endpoint.href
    submission.target = 'registration-response-frame'
    const registration = {
      requestId,
      name,
      phone,
      city: form.elements.city.value.trim(),
      role: form.elements.role.value,
      plan: selectedPlan,
    }
    Object.entries(registration).forEach(([key, value]) => {
      const input = document.createElement('input')
      input.type = 'hidden'
      input.name = key
      input.value = value
      submission.append(input)
    })

    const frame = registrationFrame.current
    if (!frame) {
      setFormMessage('Registration could not be sent. Please refresh and try again.')
      return
    }

    setIsSubmitting(true)
    setFormMessage('Sending registration…')
    const timeout = window.setTimeout(() => {
      window.removeEventListener('message', handleResponse)
      submission.remove()
      setIsSubmitting(false)
      setFormMessage('No response from Google Sheets. Please try again.')
    }, 20000)
    function handleResponse(response) {
      let responseOrigin
      try {
        responseOrigin = new URL(response.origin)
      } catch {
        return
      }
      if (
        responseOrigin.protocol !== 'https:' ||
        !responseOrigin.hostname.endsWith('script.googleusercontent.com') ||
        response.data?.type !== 'estatlab-registration-result' ||
        response.data?.requestId !== requestId
      ) return
      window.clearTimeout(timeout)
      window.removeEventListener('message', handleResponse)
      submission.remove()
      if (response.data.ok && selectedPlan === 'course') {
        window.location.assign(coursePaymentUrl)
        return
      }
      setIsSubmitting(false)
      setFormMessage(response.data.ok
        ? 'Registration received. Session details will be shared on WhatsApp.'
        : response.data.message || 'Could not save registration. Please try again.')
    }
    window.addEventListener('message', handleResponse)
    document.body.append(submission)
    submission.submit()
  }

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

      <section className="masterclass-section" id="masterclass" data-reveal>
        <header>
          <p>Every Sunday · Live</p>
          <h2>Sunday <em>Masterclass</em></h2>
          <small>2 કલાકમાં સમજો કે real estate sales માં career કેવી રીતે બને છે — simple language માં, real examples સાથે.</small>
        </header>
        <div className="masterclass-grid">
          <article className="masterclass-details">
            <h3>આ session માં શું શીખશો</h3>
            <div className="masterclass-facts">
              <div><small>Day</small><strong>Every Sunday</strong></div>
              <div><small>Duration</small><strong>2 hours</strong></div>
              <div><small>Language</small><strong>Gujarati + English</strong></div>
              <div><small>Best for</small><strong>Age 20–29</strong></div>
            </div>
            <ul>
              <li>Real estate industry ની basics અને opportunities</li>
              <li>Sales executive નું real day-to-day કામ કેવું હોય છે</li>
              <li>Buyer ને સમજવાની અને clearly વાત કરવાની રીત</li>
              <li>આ career માં growth — અને શું challenging છે એ પણ</li>
              <li>15-day Sales Mastery Course નો roadmap</li>
              <li>Live Q&amp;A</li>
            </ul>
          </article>
          <aside className="masterclass-price">
            <div>
              <span>Seat booking</span>
              <strong>FREE</strong>
              <p>Registration પછી session ની link અને time WhatsApp પર મળશે.</p>
            </div>
            <a className="outline-button" href="#register" onClick={() => setSelectedPlan('masterclass')}>
              Register for free
            </a>
          </aside>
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

      <section className="registration-section" id="register" data-reveal>
        <header>
          <p>Registration open</p>
          <h2>Register for <em>EstatLab</em></h2>
          <small>Program select કરો, details ભરો અને seat book કરો.</small>
        </header>

        <div className="registration-grid">
          <form className="registration-form" onSubmit={handleRegistration} noValidate>
            <div className="plan-options" role="radiogroup" aria-label="Choose program">
              <label className={selectedPlan === 'masterclass' ? 'is-selected' : ''}>
                <input
                  type="radio"
                  name="plan"
                  value="masterclass"
                  checked={selectedPlan === 'masterclass'}
                  onChange={(event) => setSelectedPlan(event.target.value)}
                />
                <span>
                  <strong>Sunday Masterclass</strong>
                  <small>2 hours · every Sunday · live</small>
                </span>
                <b>FREE</b>
              </label>
              <label className={selectedPlan === 'course' ? 'is-selected' : ''}>
                <input
                  type="radio"
                  name="plan"
                  value="course"
                  checked={selectedPlan === 'course'}
                  onChange={(event) => setSelectedPlan(event.target.value)}
                />
                <span>
                  <strong>15-day Sales Mastery</strong>
                  <small>1st batch · 1 January · 50 seats</small>
                </span>
                <b><del>₹15,999</del> ₹4,999</b>
              </label>
            </div>

            <div className="registration-fields">
              <label>
                Full name
                <input name="name" required autoComplete="name" placeholder="તમારું નામ" />
              </label>
              <label>
                WhatsApp number
                <input name="phone" required inputMode="numeric" autoComplete="tel-national" placeholder="10-digit mobile number" maxLength="10" />
              </label>
              <label>
                City
                <input name="city" autoComplete="address-level2" placeholder="Surat" />
              </label>
              <label>
                You are a
                <select name="role" defaultValue="College student">
                  <option>College student</option>
                  <option>Fresher</option>
                  <option>Sales executive</option>
                  <option>Exploring real estate</option>
                  <option>Other</option>
                </select>
              </label>
            </div>

            <button className="outline-button registration-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? 'Submitting…'
                : selectedPlan === 'masterclass' ? 'Register for free' : 'Proceed to pay ₹4,999'}
            </button>
            <p className="registration-message" role="status">{formMessage}</p>
          </form>

          <aside className="registration-summary">
            <div>
              <span>Payment summary</span>
              <strong>{selectedPlan === 'masterclass' ? 'Sunday Masterclass' : '15-day Sales Mastery'}</strong>
              <b>{selectedPlan === 'masterclass' ? 'FREE' : '₹4,999'}</b>
            </div>
            <ul>
              <li>Payment complete થતા જ seat confirm</li>
              <li>WhatsApp પર confirmation અને details</li>
              <li>Masterclass: Sunday session link અને time</li>
              <li>Course: onboarding અને bonuses details</li>
            </ul>
          </aside>
        </div>
      </section>
      <iframe
        ref={registrationFrame}
        name="registration-response-frame"
        title="Registration response"
        className="registration-response-frame"
        aria-hidden="true"
        tabIndex="-1"
      />

      <section className="offers-section closing-offers" data-reveal>
        <div className="offers-grid">
          {offers.map((offer) => <OfferCard key={offer.title} offer={offer} />)}
          <GridDivider />
        </div>
      </section>

      <a
        className={`mobile-sticky-join ${showMobileJoin ? 'is-visible' : ''}`}
        href="#register"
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
