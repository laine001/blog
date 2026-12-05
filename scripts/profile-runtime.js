/* Profile 静态页交互：替代 Rspress 客户端 JS，避免路由把页面覆盖成博客首页 */
;(function () {
  var root = document.querySelector('.profile-root')
  if (!root) return

  Array.prototype.slice.call(document.querySelectorAll('a[href^="#"]')).forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1)
      var target = document.getElementById(id)
      if (!target) return
      e.preventDefault()
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      history.replaceState(null, '', '#' + id)
    })
  })

  var nightKey = '__NIGHT_KEY__'
  var isNight = false
  var saved = null
  try { saved = localStorage.getItem(nightKey) } catch (e) { /* 隐私模式忽略 */ }
  isNight = saved ? saved === 'night' : window.matchMedia('(prefers-color-scheme: dark)').matches

  function applyTheme() {
    if (isNight) root.setAttribute('data-theme', 'night')
    else root.removeAttribute('data-theme')
    var btn = document.getElementById('themeBtn')
    if (btn) {
      btn.setAttribute('aria-pressed', isNight ? 'true' : 'false')
      btn.setAttribute('aria-label', isNight ? '切换到日间模式' : '切换到夜间模式')
    }
  }
  applyTheme()

  var themeBtn = document.getElementById('themeBtn')
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      isNight = !isNight
      try { localStorage.setItem(nightKey, isNight ? 'night' : 'day') } catch (e) { /* 忽略 */ }
      applyTheme()
    })
  }

  var revs = Array.prototype.slice.call(root.querySelectorAll('.rev'))
  if (!('IntersectionObserver' in window)) {
    revs.forEach(function (el) { el.classList.add('in') })
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, i) {
        if (!entry.isIntersecting) return
        var el = entry.target
        window.setTimeout(function () { el.classList.add('in') }, Math.min(i, 4) * 70)
        io.unobserve(el)
      })
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' })
    revs.forEach(function (el) { io.observe(el) })
  }

  var mpCard = document.getElementById('mpCard')
  var modal = document.getElementById('mpModal')
  if (!mpCard || !modal) return
  var previousOverflow = ''
  var focusTimer = null

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      closeModal()
      return
    }
    if (e.key !== 'Tab') return
    var focusables = Array.prototype.slice.call(
      modal.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])')
    )
    if (!focusables.length) return
    var first = focusables[0]
    var last = focusables[focusables.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  function closeModal() {
    modal.classList.remove('is-open')
    modal.setAttribute('aria-hidden', 'true')
    document.body.style.overflow = previousOverflow
    if (focusTimer) {
      clearTimeout(focusTimer)
      focusTimer = null
    }
    document.removeEventListener('keydown', onKeyDown)
    mpCard.focus()
  }

  mpCard.addEventListener('click', function () {
    previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    modal.classList.add('is-open')
    modal.setAttribute('aria-hidden', 'false')
    focusTimer = window.setTimeout(function () {
      var closeBtn = modal.querySelector('.modal-x')
      if (closeBtn) closeBtn.focus()
    }, 40)
    document.addEventListener('keydown', onKeyDown)
  })

  Array.prototype.slice.call(modal.querySelectorAll('[data-close]')).forEach(function (el) {
    el.addEventListener('click', closeModal)
  })
})()
