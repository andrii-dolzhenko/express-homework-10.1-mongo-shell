// Theme preference is local to this static preview.
const themeKey = 'express-studio-hw10.1-theme'
const themeForm = document.querySelector('.theme-form')
const themeButtons = document.querySelectorAll('[data-theme-choice]')

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme
  for (const button of themeButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.themeChoice === theme))
  }
}

let savedTheme = 'light'
try {
  if (localStorage.getItem(themeKey) === 'dark') savedTheme = 'dark'
} catch {
  // Storage may be unavailable; the theme still works for this page.
}
applyTheme(savedTheme)
for (const button of themeButtons) {
  button.addEventListener('click', () => {
    const theme = button.dataset.themeChoice
    applyTheme(theme)
    try {
      localStorage.setItem(themeKey, theme)
    } catch {
      // Keep the selected theme even without persistent storage.
    }
  })
}
themeForm.hidden = false
