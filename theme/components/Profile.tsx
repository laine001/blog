import { useEffect, useRef, useState, type MouseEvent } from 'react'
import './Profile.css'

/* ---------- 图标 ---------- */
function IcoMoon() {
  return (
    <svg className="ic-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
    </svg>
  )
}
function IcoSun() {
  return (
    <svg className="ic-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4" />
    </svg>
  )
}
function IcoArrowRight() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}
function IcoArrowUpRight() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 18 18 6M9 6h9v9" />
    </svg>
  )
}
function IcoExpand() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
    </svg>
  )
}
function IcoScan() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
    </svg>
  )
}
function IcoClose() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

/* ---------- 卡片 ---------- */
type CoverProps = {
  cls?: string
  label: string
  badge: string
  num: string
}

function Cover({ cls = '', label, badge, num }: CoverProps) {
  return (
    <div className={`cover ${cls}`}>
      <span className="c-label">{label}</span>
      <span className="badge">{badge}</span>
      <span className="c-num" aria-hidden="true">{num}</span>
    </div>
  )
}

type CardBodyProps = {
  title: string
  kind: string
  desc: string
  tags: string[]
  url: string
  urlArrow?: 'up' | 'scan' | 'expand'
  children?: never
}

function CardBody({ title, kind, desc, tags, url, urlArrow = 'up' }: CardBodyProps) {
  return (
    <div className="card-body">
      <div className="card-top">
        <h3>{title}</h3>
        <span className="kind">{kind}</span>
      </div>
      <p>{desc}</p>
      <div className="tags">
        {tags.map((t) => <span className="tag" key={t}>{t}</span>)}
      </div>
      <div className="card-foot">
        <span className="u">{url}</span>
        <span className="arrow">
          {urlArrow === 'scan' ? <IcoScan /> : urlArrow === 'expand' ? <IcoExpand /> : <IcoArrowUpRight />}
        </span>
      </div>
    </div>
  )
}

/* ---------- 主组件 ---------- */
export default function Profile() {
  const rootRef = useRef<HTMLDivElement>(null)
  const themeBtnRef = useRef<HTMLButtonElement>(null)
  const mpCardRef = useRef<HTMLButtonElement>(null)
  const modalRef = useRef<HTMLDivElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)

  const [night, setNight] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)

  /* Rspress 对 blank 页会用站点 title 覆盖 frontmatter，这里设回本页标题 */
  useEffect(() => {
    document.title = 'Laine — Portfolio · Profile'
  }, [])

  /* 主题：读取本地偏好 / 系统偏好 */
  useEffect(() => {
    let saved: string | null = null
    try { saved = window.localStorage.getItem('profile-night') } catch { /* 隐私模式忽略 */ }
    const initial = saved ? saved === 'night' : window.matchMedia('(prefers-color-scheme: dark)').matches
    setNight(initial)
  }, [])

  /* 主题按钮 aria 状态同步 */
  useEffect(() => {
    const btn = themeBtnRef.current
    if (!btn) return
    btn.setAttribute('aria-pressed', night ? 'true' : 'false')
    btn.setAttribute('aria-label', night ? '切换到日间模式' : '切换到夜间模式')
  }, [night])

  function toggleTheme() {
    const next = !night
    setNight(next)
    try { window.localStorage.setItem('profile-night', next ? 'night' : 'day') } catch { /* 忽略 */ }
  }

  /* 入场动画：IntersectionObserver */
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const els = Array.from(root.querySelectorAll<HTMLElement>('.rev'))
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, i) => {
          if (!entry.isIntersecting) return
          const el = entry.target as HTMLElement
          window.setTimeout(() => el.classList.add('in'), Math.min(i, 4) * 70)
          io.unobserve(el)
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -5% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  /* 弹框：锁滚动、焦点、键盘 */
  useEffect(() => {
    if (!modalOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusTimer = window.setTimeout(() => closeBtnRef.current?.focus(), 40)

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        closeModal()
        return
      }
      if (e.key !== 'Tab') return
      const panel = modalRef.current
      if (!panel) return
      const focusables = Array.from(
        panel.querySelectorAll<HTMLElement>('button, a[href], [tabindex]:not([tabindex="-1"])'),
      )
      if (!focusables.length) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', onKeyDown)
    }
    // closeModal 仅调用稳定 state setter 与 ref，依赖省略安全
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalOpen])

  function closeModal() {
    setModalOpen(false)
    mpCardRef.current?.focus()
  }

  function goAnchor(e: MouseEvent<HTMLAnchorElement>, id: string) {
    e.preventDefault()
    e.stopPropagation()
    const target = document.getElementById(id)
    if (!target) return
    target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    window.history.replaceState(null, '', `#${id}`)
  }

  return (
    <div className="profile-root" ref={rootRef} data-theme={night ? 'night' : undefined}>
      <header className="bar">
        <div className="shell bar-inner">
          <a className="brand" href="#top" onClick={(e) => goAnchor(e, 'top')}><i className="dot" aria-hidden="true" /><span className="txt">Laine</span></a>
          <nav className="nav">
            <a href="#about" onClick={(e) => goAnchor(e, 'about')}>关于</a>
            <a href="#works" className="hide-sm" onClick={(e) => goAnchor(e, 'works')}>作品</a>
            <a href="#contact" className="hide-sm" onClick={(e) => goAnchor(e, 'contact')}>联系</a>
          </nav>
          <div className="bar-right">
            <button
              className="theme"
              id="themeBtn"
              ref={themeBtnRef}
              type="button"
              aria-label="切换夜间模式"
              aria-pressed="false"
              onClick={toggleTheme}
            >
              <IcoMoon />
              <IcoSun />
            </button>
            <a className="cta" href="https://github.com/LAINE001" target="_blank" rel="noopener">
              GitHub
              <IcoArrowUpRight />
            </a>
          </div>
        </div>
      </header>

      <main id="top">
        <div className="shell">

          {/* 首屏 */}
          <section className="hero" aria-label="简介">
            <div className="rev">
              <span className="label">Portfolio — Profile · 2026</span>
              <h1>把想法，做成<br /><span className="hl">看得见</span>的东西。</h1>
              <p className="lede">七个项目，从组件库到内容产品。能公开访问的都留了入口，点开就能看到实物；还没有地址的，就先留个位置。不多做，也不欠做。</p>
              <div className="acts">
                <a className="btn primary" href="#works" onClick={(e) => goAnchor(e, 'works')}>
                  看七件作品
                  <IcoArrowRight />
                </a>
                <a className="btn ghost" href="#contact" onClick={(e) => goAnchor(e, 'contact')}>
                  聊聊
                  <IcoArrowRight />
                </a>
              </div>
            </div>

            <aside className="day-card rev" aria-label="近况">
              <div className="day-head">
                <span className="label">Dagsljus · 近况</span>
                <span className="pill"><i />可接新项目</span>
              </div>

              <svg className="arc" viewBox="0 0 320 130" role="img" aria-label="日照弧线示意">
                <path className="sun-path" d="M18 112C60 34 260 34 302 112" />
                <path className="track" d="M18 112C60 34 260 34 302 112" />
                <line className="horizon" x1="6" y1="112" x2="314" y2="112" />
                <circle className="sun" cx="228" cy="55" r="9" />
                <circle cx="228" cy="55" r="16" fill="none" stroke="rgba(5,150,105,.22)" strokeWidth={1.4} />
              </svg>

              <div className="day-rows">
                <div className="day-row"><span>方向</span><b>全站 · AI</b></div>
                <div className="day-row"><span>常用</span><b>React · Node · Python</b></div>
                <div className="day-row"><span>更新</span><b>2026.11</b></div>
              </div>
            </aside>
          </section>

          {/* 数据 */}
          <section className="stats" aria-label="概览">
            <div className="stat tint-1 rev"><b>7</b><span>件作品 · 全部可看</span></div>
            <div className="stat tint-2 rev"><b>100+</b><span>GitHub stars</span></div>
            <div className="stat tint-3 rev"><b>JS·Python</b><span>日常工具与栈</span></div>
          </section>

          {/* 关于 */}
          <section id="about">
            <div className="sec rev">
              <div>
                <span className="label">01 — Om / 关于</span>
                <h2>不多做，也不欠做。</h2>
              </div>
              <span className="meta">Profile / 刚好</span>
            </div>

            <div className="about-grid">
              <div className="about-card rev">
                <p>
                  喜欢把结构理清楚，也喜欢留一点温度。做的东西大多围绕界面、内容和一点点手作感——
                  <span className="soft">不追求炫技，更在意用起来是不是舒服。</span>
                </p>
                <p className="soft">
                  一个人从概念走到上线：先弄清楚要解决什么，再决定怎么画、怎么写，最后把细节收干净。
                  合作过的团队不大，但也算各有脾气，学到最多的是耐心。
                </p>
                <div className="quote">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 12.5l4.5 4.5L19.5 6.5" /></svg>
                  慢慢做，认真收尾。
                </div>
              </div>

              <aside className="mat rev">
                <span className="label">Verktøy / 工具</span>
                <ul>
                  <li><span>前端</span><b>React · Vue 3</b></li>
                  <li><span>服务</span><b>Node · Python</b></li>
                  <li><span>内容</span><b>VitePress · Markdown</b></li>
                  <li><span>部署</span><b>GitHub Pages · Vercel</b></li>
                </ul>
                <p className="foot">工具会换，顺手和合适才留得下来。</p>
              </aside>
            </div>
          </section>

          {/* 作品 */}
          <section id="works">
            <div className="sec rev">
              <div>
                <span className="label">02 — Utvalgt / 作品</span>
                <h2>做过的东西</h2>
              </div>
              <span className="meta">01 — 07</span>
            </div>

            <div className="grid">
              <a className="card rev" href="https://laine001.github.io/ikun-ui/" target="_blank" rel="noopener">
                <Cover label="Design System" badge="已上线" num="01" />
                <CardBody
                  title="ikun-ui"
                  kind="Vue 3"
                  desc="基于 Vue 3 与 monorepo 的前端 UI 组件库，GitHub 100+ star。从组件设计到仓库工程化一并自己搭。"
                  tags={['Monorepo', '开源', '组件设计']}
                  url="laine001.github.io/ikun-ui"
                />
              </a>

              <a className="card rev" href="https://itpmp.cc/" target="_blank" rel="noopener">
                <Cover cls="c2" label="Knowledge Base" badge="已上线" num="02" />
                <CardBody
                  title="ITPMP"
                  kind="Docs"
                  desc="软考高项的系统化文档记录与总结，长期整理、持续更新，在 Google / Bing 相关检索中排在前列。"
                  tags={['内容', 'SEO', '知识库']}
                  url="itpmp.cc"
                />
              </a>

              <button
                className="card rev"
                type="button"
                id="mpCard"
                ref={mpCardRef}
                aria-haspopup="dialog"
                aria-controls="mpModal"
                onClick={() => setModalOpen(true)}
              >
                <Cover cls="c3" label="City Guide" badge="暂无外链" num="03" />
                <CardBody
                  title="跟着博主去探店"
                  kind="WeChat"
                  desc="收录美食博主亲测过、值得一去的宝藏小店，按街区与品类整理，翻一翻就知道下一家去哪。"
                  tags={['微信', '探店', '收藏']}
                  url="查看小程序"
                  urlArrow="expand"
                />
              </button>

              <a className="card rev" href="https://emoji.lainelab.cn/" target="_blank" rel="noopener">
                <Cover cls="c4" label="Symbol Library" badge="已上线" num="04" />
                <CardBody
                  title="emoji 博物馆"
                  kind="Tools"
                  desc="完整收录 emoji，支持一键复制与本地收藏。把零散的符号整理成一份可检索、可带走的清单。"
                  tags={['emoji', '本地收藏', '检索']}
                  url="emoji.lainelab.cn"
                />
              </a>

              <div className="card is-static rev">
                <Cover cls="c5" label="Mini Program" badge="暂无外链" num="05" />
                <CardBody
                  title="资源分享小程序"
                  kind="WeChat"
                  desc="按品类收录多种资源，支持一键分享、免费获取。面向微信场景的轻量工具，扫码即可用。"
                  tags={['微信', '分享', '资源']}
                  url="扫码使用"
                  urlArrow="scan"
                />
              </div>

              <a className="card rev" href="https://blog.lainelab.cn/" target="_blank" rel="noopener">
                <Cover cls="c6" label="Journal" badge="已上线" num="06" />
                <CardBody
                  title="个人博客"
                  kind="Blog"
                  desc="记录前端、与生活的技术博客。基于 VitePress，自定义主题、组件与动效，也是这个页面所在的地方。"
                  tags={['VitePress', 'Markdown', '静态站点']}
                  url="blog.lainelab.cn"
                />
              </a>

              <a className="card rev wide" href="https://rx-dog.vercel.app" target="_blank" rel="noopener">
                <Cover cls="c7" label="Search Tool" badge="已上线" num="07" />
                <CardBody
                  title="原研药查询"
                  kind="Data"
                  desc="按名称快速检索原研药信息的查询工具，界面轻、输入即得结果，适合随手查一查。"
                  tags={['查询', '数据']}
                  url="rx-dog.vercel.app"
                />
              </a>
            </div>

            {/* Profile 流程 */}
            <div className="steps">
              <div className="step rev"><b>01</b><h3>先问为什么</h3><p>把要解决的问题写清楚，再动手，避免把界面做成清单。</p></div>
              <div className="step rev"><b>02</b><h3>结构先行</h3><p>层级、间距、命名先定下来，样式只是最后一步。</p></div>
              <div className="step rev"><b>03</b><h3>留够呼吸</h3><p>一行文案、一块留白，都是功能的一部分。</p></div>
              <div className="step rev"><b>04</b><h3>收尾再检查</h3><p>窄屏、深浅色、动效开关都过一遍，才算做完。</p></div>
            </div>
          </section>

          {/* 联系 */}
          <section id="contact">
            <div className="sec rev">
              <div>
                <span className="label">03 — Kontakt / 联系</span>
                <h2>聊两句？</h2>
              </div>
              <span className="meta">回复 · 两日内</span>
            </div>

            <div className="contact rev">
              <div>
                <span className="label">Hej / 你好</span>
                <h2>慢慢做，<br /><span className="hl">认真收尾。</span></h2>
                <p className="sub">有新想法，或者只是想聊聊界面与排版，都欢迎来信。GitHub 上也能找到我，博客里还有些没写完的事。</p>
                <div className="acts">
                  <a className="btn primary" href="https://github.com/LAINE001" target="_blank" rel="noopener">
                    GitHub / LAINE001
                    <IcoArrowUpRight />
                  </a>
                  <a className="btn ghost" href="https://blog.lainelab.cn/" target="_blank" rel="noopener">
                    去博客看看
                    <IcoArrowRight />
                  </a>
                </div>
              </div>

              <div className="contact-side">
                <a className="k-row" href="https://github.com/LAINE001" target="_blank" rel="noopener">
                  <span className="l"><b>GitHub</b><span>LAINE001</span></span>
                  <IcoArrowUpRight />
                </a>
                <a className="k-row" href="https://blog.lainelab.cn/" target="_blank" rel="noopener">
                  <span className="l"><b>技术博客</b><span>blog.lainelab.cn</span></span>
                  <IcoArrowUpRight />
                </a>
                <a className="k-row" href="https://laine001.github.io/ikun-ui/" target="_blank" rel="noopener">
                  <span className="l"><b>UI 组件库</b><span>ikun-ui</span></span>
                  <IcoArrowUpRight />
                </a>
              </div>
            </div>

            <footer>
              <span>© 2026 Laine</span>
              <a href="#top" onClick={(e) => goAnchor(e, 'top')}>回到顶部 ↑</a>
            </footer>
          </section>
        </div>
      </main>

      {/* 小程序弹框 */}
      <div
        className={`modal ${modalOpen ? 'is-open' : ''}`}
        id="mpModal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mpTitle"
        aria-hidden={!modalOpen}
        ref={modalRef}
      >
        <div className="modal-mask" data-close onClick={closeModal} />
        <div className="modal-panel">
          <button className="modal-x" type="button" data-close ref={closeBtnRef} aria-label="关闭" onClick={closeModal}>
            <IcoClose />
          </button>
          <span className="label">WeChat Mini Program</span>
          <h3 id="mpTitle">跟着博主去探店</h3>
          <p>美食博主亲测的宝藏小店，按街区与品类收好，扫码打开就能跟着逛。</p>
          <div className="mp-qr">
            <span>小程序码</span>
            <small>待补充</small>
          </div>
        </div>
      </div>
    </div>
  )
}
