import { useEffect, useRef } from 'react'
import landingPage from './landing.html?raw'

const coursePaymentUrl = 'https://u.payu.in/PAYUMN/qIkil7TYAdvA'
const whatsappNumber = '917046612362'
const googleSheetsEndpointUrl = import.meta.env.VITE_GOOGLE_APPS_SCRIPT_URL?.trim()
  || 'https://script.google.com/macros/s/AKfycbxj3yP-CD1H7YwiWTJvBNYMX3zMcdE7uIiLrn8gW7gJJsVoPc-w6I9h5Y4I-CbrNfzBwA/exec'
const globalStyles = landingPage.match(/<head>[\s\S]*?<style>([\s\S]*?)<\/style>/i)?.[1]
const bodyMarkup = landingPage.match(/<body>([\s\S]*?)<\/body>/i)?.[1]

if (!globalStyles || !bodyMarkup) {
  throw new Error('The EstatLab landing page is missing its global styles or document body.')
}

const pageMarkup = `<style>${globalStyles}</style>${bodyMarkup
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
  .replaceAll('₹199', 'FREE')
  .replace('<div class="price"><span class="cur">₹</span>199</div>', '<div class="price">FREE</div>')
  .replaceAll('Book my seat · FREE', 'Register for free')
  .replace(
    '<summary>Masterclass માટે FREE કેમ?</summary><p>FREE seat booking fee છે, જેથી seriously શીખવા માંગતા લોકો જોડાય અને દરેકને session માં proper attention મળે.</p>',
    '<summary>Masterclass ખરેખર free છે?</summary><p>હા, Sunday Masterclass માટે કોઈ seat booking fee નથી. Registration પછી session ની link અને time WhatsApp પર મળશે.</p>',
  )}`

const modules = [
  ['Real estate basics & opportunities', 'Industry, property types અને career opportunities.'],
  ['Sales fundamentals', 'Real estate sales mindset અને complete sales cycle.'],
  ['Project presentation', 'Project ને clearly અને confidently present કરવાની રીત.'],
  ['Property showcase', 'Site visit અને sample flat showcase practically.'],
  ['Customer handling', 'Buyer psychology, needs સમજવી અને objections handle કરવા.'],
  ['Telecalling', 'Calling scripts, first impression અને appointment fixing.'],
  ['Follow-up & CRM', 'Leads track કરો, timely follow-up કરો — Excel CRM સાથે.'],
  ['Negotiation & closing', 'Price discussion, negotiation અને deal closing.'],
  ['Paperwork & legal', 'Booking થી documentation સુધી basic legal process.'],
]

function App() {
  const pageRef = useRef(null)
  const registrationFrame = useRef(null)

  useEffect(() => {
    const page = pageRef.current
    if (!page) return undefined

    const controller = new AbortController()
    const { signal } = controller
    let countdownTimer
    let responseTimer
    let pendingSubmission

    const moduleList = page.querySelector('#modules')
    if (moduleList) {
      moduleList.replaceChildren()
      modules.forEach(([title, description], index) => {
        const module = document.createElement('div')
        module.className = 'module'
        const number = document.createElement('div')
        number.className = 'n'
        number.textContent = String(index + 1).padStart(2, '0')
        const content = document.createElement('div')
        const heading = document.createElement('h4')
        heading.textContent = title
        const detail = document.createElement('p')
        detail.className = 'gu'
        detail.textContent = description
        content.append(heading, detail)
        module.append(number, content)
        moduleList.append(module)
      })
    }

    page.querySelector('.video-box')?.remove()
    const callButton = page.querySelector('#callBtn')
    if (callButton) {
      callButton.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent("Hi EstatLab! I'd like to book a free guidance call.")}`
      callButton.target = '_blank'
      callButton.rel = 'noopener noreferrer'
    }

    const year = page.querySelector('#yr')
    if (year) year.textContent = String(new Date().getFullYear())

    const countdownNodes = ['cdD', 'cdH', 'cdM', 'cdS']
      .map((id) => page.querySelector(`#${id}`))
    if (countdownNodes.every(Boolean)) {
      const batchStart = new Date('2027-01-01T10:00:00+05:30').getTime()
      const tick = () => {
        let remaining = Math.max(0, batchStart - Date.now())
        const days = Math.floor(remaining / 864e5)
        remaining -= days * 864e5
        const hours = Math.floor(remaining / 36e5)
        remaining -= hours * 36e5
        const minutes = Math.floor(remaining / 6e4)
        remaining -= minutes * 6e4
        const seconds = Math.floor(remaining / 1e3)
        ;[days, hours, minutes, seconds].forEach((value, index) => {
          countdownNodes[index].textContent = String(value).padStart(2, '0')
        })
      }
      tick()
      countdownTimer = window.setInterval(tick, 1000)
    }

    const form = page.querySelector('#regForm')
    const payButton = page.querySelector('#payBtn')
    const message = page.querySelector('#formMsg')
    if (!form || !payButton || !message) {
      throw new Error('The EstatLab landing page registration form is incomplete.')
    }

    const currentPlan = () => form.querySelector('input[name="plan"]:checked')?.value
    const updateButton = () => {
      payButton.textContent = currentPlan() === 'masterclass'
        ? 'Register for free'
        : 'Proceed to pay ₹4,999'
    }
    form.querySelectorAll('input[name="plan"]').forEach((radio) => {
      radio.addEventListener('change', updateButton, { signal })
    })
    page.querySelectorAll('[data-plan]').forEach((link) => {
      link.addEventListener('click', () => {
        const radio = form.querySelector(`input[value="${link.dataset.plan}"]`)
        if (radio) {
          radio.checked = true
          updateButton()
        }
      }, { signal })
    })
    updateButton()

    form.addEventListener('submit', (event) => {
      event.preventDefault()
      const name = form.elements.name.value.trim()
      const phone = form.elements.phone.value.replace(/\D/g, '')
      const plan = currentPlan()

      if (!name) {
        message.textContent = 'કૃપા કરીને તમારું નામ લખો.'
        form.elements.name.focus()
        return
      }
      if (phone.length !== 10) {
        message.textContent = 'કૃપા કરીને 10-digit WhatsApp number લખો.'
        form.elements.phone.focus()
        return
      }

      let endpoint
      try {
        endpoint = new URL(googleSheetsEndpointUrl)
      } catch {
        message.textContent = 'Google Sheets endpoint URL is invalid.'
        return
      }
      if (endpoint.protocol !== 'https:' || endpoint.hostname !== 'script.google.com') {
        message.textContent = 'Google Sheets endpoint must be a secure Google Apps Script Web App URL.'
        return
      }

      const frame = registrationFrame.current
      if (!frame) {
        message.textContent = 'Registration could not be sent. Please refresh and try again.'
        return
      }

      const requestId = crypto.randomUUID()
      pendingSubmission = document.createElement('form')
      pendingSubmission.method = 'POST'
      pendingSubmission.action = endpoint.href
      pendingSubmission.target = 'registration-response-frame'
      const registration = {
        requestId,
        name,
        phone,
        city: form.elements.city.value.trim(),
        role: form.elements.role.value,
        plan,
      }
      Object.entries(registration).forEach(([key, value]) => {
        const input = document.createElement('input')
        input.type = 'hidden'
        input.name = key
        input.value = value
        pendingSubmission.append(input)
      })

      payButton.disabled = true
      message.textContent = 'Sending registration…'
      const handleResponse = (response) => {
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

        window.clearTimeout(responseTimer)
        window.removeEventListener('message', handleResponse)
        pendingSubmission?.remove()
        pendingSubmission = null
        if (response.data.ok && plan === 'course') {
          window.location.assign(coursePaymentUrl)
          return
        }
        payButton.disabled = false
        message.textContent = response.data.ok
          ? 'Registration received. Session details will be shared on WhatsApp.'
          : response.data.message || 'Could not save registration. Please try again.'
      }
      window.addEventListener('message', handleResponse, { signal })
      responseTimer = window.setTimeout(() => {
        window.removeEventListener('message', handleResponse)
        pendingSubmission?.remove()
        pendingSubmission = null
        payButton.disabled = false
        message.textContent = 'No response from Google Sheets. Please try again.'
      }, 20000)
      document.body.append(pendingSubmission)
      pendingSubmission.submit()
    }, { signal })

    return () => {
      controller.abort()
      window.clearInterval(countdownTimer)
      window.clearTimeout(responseTimer)
      pendingSubmission?.remove()
    }
  }, [])

  return (
    <>
      <div ref={pageRef} dangerouslySetInnerHTML={{ __html: pageMarkup }} />
      <iframe
        ref={registrationFrame}
        name="registration-response-frame"
        title="Registration response"
        aria-hidden="true"
        tabIndex="-1"
        style={{ position: 'absolute', width: 0, height: 0, border: 0 }}
      />
    </>
  )
}

export default App
