/* global document */

/**
 * Progressive enhancement for the session cards and the sessions filter.
 * Without JavaScript, session actions show open and the filter has a Filter button.
 */
export default function initTrainingLaunchpad() {
  document.querySelectorAll('[data-session-toggle]').forEach(toggle => {
    const body = document.getElementById(toggle.getAttribute('aria-controls'))

    if (!body) {
      return
    }

    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true'

      toggle.setAttribute('aria-expanded', String(!expanded))
      body.hidden = expanded
    })
  })

  document.querySelectorAll('[data-sessions-filter]').forEach(form => {
    const select = form.querySelector('select')

    if (select) {
      select.addEventListener('change', () => form.submit())
    }
  })
}
