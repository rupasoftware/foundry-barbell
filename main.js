const header = document.querySelector('.masthead')
const menu = header.querySelector('.mobile-navigation')
const sectionLinks = header.querySelectorAll(
  '.desktop-nav a, .mobile-menu > nav a',
)

function markCurrentSection() {
  const section = location.hash || '#club'
  for (const link of sectionLinks) {
    if (link.hash === section) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  }
}

markCurrentSection()
window.addEventListener('hashchange', markCurrentSection)

header.addEventListener('click', (event) => {
  if (event.target.closest('a[href^="#"]')) menu.open = false
})

header.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !menu.open) return
  menu.open = false
  menu.querySelector('summary').focus()
})

const options = document.querySelector('.training-options')
const plan = options.querySelector('#plan')
const track = options.querySelector('#track')
const coach = options.querySelector('#coach')
const time = options.querySelector('#window')

function updateSummary() {
  const { name, price, description } = plan.selectedOptions[0].dataset
  const values = {
    plan: name,
    price,
    description,
    track: track.selectedOptions[0].text,
    coach: coach.selectedOptions[0].text,
    window: time.selectedOptions[0].text,
  }

  for (const [field, value] of Object.entries(values)) {
    const output = document.getElementById(`summary-${field}`)
    if (output.textContent.trim() !== value) output.textContent = value
  }
}

options.addEventListener('change', updateSummary)
options.disabled = false
updateSummary()

document.querySelector('main').addEventListener('click', (event) => {
  const choice = event.target.closest('a[data-plan], a[data-track]')
  if (
    !choice ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    event.altKey
  )
    return

  if (choice.hasAttribute('data-plan')) plan.value = choice.dataset.plan
  else track.value = choice.dataset.track
  updateSummary()
})
