import React, { lazy, Suspense, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { services, faqs } from './lib/data'

gsap.registerPlugin(ScrollTrigger)

const Scene = lazy(() => import('./components/Scene'))

const Arrow = () => <span aria-hidden="true">↗</span>

function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState('home')
  const location = useLocation()
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    document.body.classList.toggle('menu-open', open)
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.classList.remove('menu-open')
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])
  useEffect(() => {
    setOpen(false)
  }, [location.pathname])
  useEffect(() => {
    if (location.pathname !== '/') {
      setActiveSection(location.pathname)
      return
    }
    const sections = ['home', 'services', 'industries', 'process']
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
      if (visible) setActiveSection(visible.target.id)
    }, { rootMargin: '-25% 0px -55%', threshold: [0.1, 0.25, 0.5] })
    sections.forEach((id) => {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    })
    return () => observer.disconnect()
  }, [location.pathname])
  const links = [
    ['/', 'Home'], ['/services', 'Services'], ['/industries', 'Industries'],
    ['/#process', 'Our Process'], ['/about', 'About'], ['/pricing', 'Pricing'], ['/contact', 'Contact']
  ]
  const isActive = (to) => {
    if (to === '/') return location.pathname === '/' && (!location.hash || location.hash === '#home') && activeSection === 'home'
    if (to === '/#process') return location.pathname === '/' && activeSection === 'process'
    return location.pathname === to
  }
  return (
    <header className={`nav ${scrolled ? 'nav--solid' : ''}`}>
      <Link className="brand" to="/" onClick={() => setOpen(false)} aria-label="DGR MEDIA home">
        <span className="brand-mark">D</span><span>DGR <b>MEDIA</b></span>
      </Link>
      <nav className={`nav-links ${open ? 'nav-links--open' : ''}`} aria-label="Main navigation">
        {links.map(([to, label]) => (
          <NavLink key={to} to={to} className={isActive(to) ? 'active' : ''} onClick={() => setOpen(false)}>{label}</NavLink>
        ))}
      </nav>
      <Link className="nav-audit" to="/free-audit">GET FREE AUDIT <Arrow /></Link>
      <button className={`menu ${open ? 'menu--open' : ''}`} onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu">
        <span /><span />
      </button>
    </header>
  )
}

function Footer() {
  return (
    <footer>
      <div className="footer-top">
        <div><p className="eyebrow">YOUR NEXT PROJECT STARTS HERE</p><h2>LET'S BUILD SOMETHING<br />THAT GROWS.</h2></div>
        <Link className="circle-link" to="/free-audit" aria-label="Request a free audit">FREE<br />AUDIT <Arrow /></Link>
      </div>
      <div className="footer-grid">
        <div><Link className="brand brand--footer" to="/"><span className="brand-mark">D</span><span>DGR <b>MEDIA</b></span></Link><p>Growth systems for ambitious remodeling businesses.</p></div>
        <div><p className="eyebrow">EXPLORE</p><Link to="/services">Services</Link><Link to="/industries">Industries</Link><Link to="/about">About</Link><Link to="/pricing">Pricing</Link></div>
        <div><p className="eyebrow">CONNECT</p><Link to="/contact">Contact</Link><Link to="/free-audit">Free ad audit</Link><Link to="/privacy-policy">Privacy policy</Link><Link to="/terms-and-conditions">Terms</Link></div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} DGR MEDIA</span><span>UNITED STATES</span></div>
    </footer>
  )
}

function Reveal({ children, className = '' }) {
  return <motion.div className={className} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>
}

function PageHero({ eyebrow, title, copy, tone = 'dark' }) {
  return (
    <section className={`page-hero page-hero--${tone}`}>
      <p className="eyebrow">{eyebrow}</p>
      <motion.h1 initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8 }}>{title}</motion.h1>
      {copy && <motion.p initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2, duration: 0.7 }}>{copy}</motion.p>}
    </section>
  )
}

function AuditForm({ compact = false }) {
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    const form = new FormData(event.currentTarget)
    const data = Object.fromEntries(form.entries())
    if (!/^.+@.+\..+$/.test(data.email)) {
      setError('Please enter a valid business email.')
      return
    }
    setStatus('loading')
    try {
      const endpoint = import.meta.env.VITE_LEAD_ENDPOINT
      if (!endpoint) {
        setStatus('idle')
        setError('Lead routing is not configured yet. Please try again when the integration is connected.')
        return
      }
      const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      if (!response.ok) throw new Error('Submission failed')
      setStatus('success')
      event.currentTarget.reset()
    } catch {
      setStatus('idle')
      setError('We could not submit your request. Please try again.')
    }
  }
  if (status === 'success') return <div className="form-success" role="status"><span>✓</span><h3>REQUEST RECEIVED</h3><p>Thank you. We will review the details you provided.</p></div>
  return (
    <form className={`audit-form ${compact ? 'audit-form--compact' : ''}`} onSubmit={handleSubmit}>
      <div className="form-grid">
        <label>FULL NAME<input name="name" required placeholder="Your name" /></label>
        <label>BUSINESS NAME<input name="business" required placeholder="Your company" /></label>
        <label>BUSINESS EMAIL<input name="email" type="email" required placeholder="you@business.com" /></label>
        <label>PHONE NUMBER<input name="phone" type="tel" required placeholder="(555) 000-0000" /></label>
        <label>WEBSITE URL<input name="website" type="url" placeholder="https://" /></label>
        <label>BUSINESS TYPE<select name="businessType" required><option value="">Select</option><option>Kitchen Remodeling</option><option>Bathroom Remodeling</option><option>Home Renovation</option><option>Construction</option><option>Other</option></select></label>
        <label>CURRENT AD PLATFORM<select name="platform"><option value="">Select</option><option>Meta Ads</option><option>Google Ads</option><option>Both</option><option>Not advertising yet</option></select></label>
        <label>MONTHLY AD SPEND<select name="spend"><option value="">Select range</option><option>Under $2,500</option><option>$2,500–$5,000</option><option>$5,000–$10,000</option><option>$10,000+</option></select></label>
      </div>
      <label>BIGGEST MARKETING CHALLENGE<textarea name="challenge" rows="4" required placeholder="Tell us what is holding growth back..." /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button--orange" disabled={status === 'loading'} type="submit">{status === 'loading' ? 'SENDING...' : 'REQUEST MY FREE AUDIT'} <Arrow /></button>
    </form>
  )
}

function Home() {
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.reveal-block').forEach((el) => {
        gsap.from(el, { y: 50, opacity: 0, duration: 1, scrollTrigger: { trigger: el, start: 'top 82%', once: true } })
      })
    })
    return () => ctx.revert()
  }, [])
  return (
    <>
      <section className="hero" id="home">
        <div className="hero-noise" />
        <div className="hero-content">
          <motion.p className="hero-kicker" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}>DIGITAL GROWTH PARTNER FOR REMODELING BUSINESSES</motion.p>
          <h1><span>MORE LEADS.</span><span>MORE PROJECTS.</span><span className="text-orange">MORE GROWTH.</span></h1>
          <motion.div className="hero-bottom" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.55, duration: 0.8 }}>
            <p>We help kitchen and bathroom remodeling contractors across the USA attract quality homeowners, generate qualified enquiries, and turn advertising into real business opportunities.</p>
            <div className="hero-actions"><Link className="button button--orange" to="/free-audit">GET YOUR FREE AD AUDIT <Arrow /></Link><a className="button button--ghost" href="#problem">EXPLORE OUR WORK ↓</a></div>
          </motion.div>
        </div>
        <div className="hero-scene" aria-hidden="true"><Suspense fallback={<div className="scene-fallback" />}><Scene /></Suspense></div>
        <div className="scroll-mark"><span>01</span><i /></div>
      </section>
      <div className="position-strip"><span>STRATEGY</span><i /><span>ADVERTISING</span><i /><span>LEAD GENERATION</span><i /><span>DIGITAL GROWTH</span></div>

      <section className="problem section" id="problem">
        <Reveal className="problem-copy"><p className="eyebrow">THE REAL CHALLENGE</p><h2>YOUR BUSINESS DESERVES MORE THAN JUST CLICKS.</h2><p>More ad activity does not automatically create more opportunities. Remodeling businesses need a complete growth system, from the first impression to the booked project.</p></Reveal>
        <div className="problem-grid reveal-block">
          {['Advertising without a clear strategy','Low-quality or inconsistent enquiries','Unclear campaign performance','Poor landing page conversions','Unpredictable lead generation','No consistent follow-up system'].map((item, i) => <div className="problem-card" key={item}><span>0{i + 1}</span><p>{item}</p></div>)}
        </div>
      </section>

      <section className="solution section" id="process">
        <Reveal><p className="eyebrow">THE DGR SYSTEM</p><h2>WE TURN ATTENTION<br />INTO OPPORTUNITY.</h2></Reveal>
        <div className="system-flow reveal-block">
          {[['01','ATTRACT','Reach the right homeowners.'],['02','CAPTURE','Convert attention into enquiries.'],['03','QUALIFY','Improve lead quality and targeting.'],['04','CONVERT','Turn enquiries into booked projects.']].map(([n,t,c], i) => (
            <div className="flow-node" key={n}><div className="flow-orbit"><span>{n}</span></div><h3>{t}</h3><p>{c}</p>{i < 3 && <b>→</b>}</div>
          ))}
        </div>
      </section>

      <section className="services section" id="services">
        <div className="section-heading reveal-block"><div><p className="eyebrow">WHAT WE DO</p><h2>SERVICES BUILT FOR<br />REAL GROWTH.</h2></div><Link className="text-link" to="/services">VIEW ALL SERVICES <Arrow /></Link></div>
        <div className="service-grid">{services.map(([n,t,c]) => <motion.article className="service-card" key={n} whileHover={{ y: -8 }}><span>{n}</span><div className="service-icon"><i /><i /><i /></div><h3>{t}</h3><p>{c}</p><Link to="/services" aria-label={`Learn more about ${t}`}>LEARN MORE <Arrow /></Link></motion.article>)}</div>
      </section>

      <section className="industries section" id="industries">
        <Reveal className="section-heading"><div><p className="eyebrow">INDUSTRIES WE SERVE</p><h2>BUILT FOR THE<br />BUSINESS OF BUILDING.</h2></div></Reveal>
        <div className="industry-grid reveal-block">
          {[['KITCHEN REMODELING','01','https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1200&q=85'],['BATHROOM REMODELING','02','https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=1200&q=85'],['HOME RENOVATION','03','https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85'],['CONSTRUCTION','04','https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=85']].map(([title,n,img]) => <article className="industry-card" key={n}><img src={img} alt="" loading="lazy" /><div><span>{n}</span><h3>{title}</h3><Link to="/industries" aria-label={`Explore ${title}`}><Arrow /></Link></div></article>)}
        </div>
      </section>

      <section className="why section">
        <Reveal><p className="eyebrow">WHY DGR MEDIA</p><h2>NOT ANOTHER<br />MARKETING AGENCY.</h2></Reveal>
        <div className="why-list reveal-block">{['Focused on remodeling businesses','Strategy before spending','Conversion-focused creative','Transparent communication','Performance-oriented approach','Continuous optimization'].map((item,i)=><div key={item}><span>0{i+1}</span><h3>{item}</h3><Arrow /></div>)}</div>
      </section>

      <section className="pricing-preview section">
        <Reveal className="pricing-copy"><p className="eyebrow">DGR GROWTH PLAN</p><h2>$1,000 <small>/ MONTH</small></h2><p>Advertising budget is not included.</p><Link className="button button--orange" to="/pricing">EXPLORE THE PLAN <Arrow /></Link></Reveal>
        <div className="included reveal-block"><p>INCLUDES</p>{['Meta Ads Management','Advertising Strategy','Campaign Setup','Lead Generation Optimization','Creative Direction','Performance Monitoring','Monthly Reporting'].map(x => <div key={x}><span>✓</span>{x}</div>)}</div>
      </section>

      <section className="portfolio section">
        <Reveal className="section-heading"><div><p className="eyebrow">SELECTED PROJECTS</p><h2>CASE STUDY SERIES.</h2></div><p>Genuine projects will be featured here as they become available.</p></Reveal>
        <div className="case-grid reveal-block">{['KITCHEN REMODELING','BATHROOM REMODELING','HOME RENOVATION'].map((title,i)=><article key={title}><div className="case-placeholder"><span>0{i+1}</span><p>REAL PROJECT<br />DATA COMING SOON</p></div><h3>{title}</h3></article>)}</div>
      </section>

      <section className="testimonial section"><p className="eyebrow">CLIENT SUCCESS STORIES</p><blockquote>"Client success stories will be featured here."</blockquote></section>

      <section className="audit-section section" id="audit">
        <Reveal className="audit-intro"><p className="eyebrow">FREE AD ACCOUNT AUDIT</p><h2>HOW MUCH POTENTIAL IS YOUR ADVERTISING LEAVING ON THE TABLE?</h2><p>Get a free review of your advertising strategy. We will help identify opportunities to improve targeting, creative, and lead generation.</p></Reveal>
        <AuditForm />
      </section>

      <section className="faq section"><Reveal><p className="eyebrow">COMMON QUESTIONS</p><h2>GOOD QUESTIONS.<br />CLEAR ANSWERS.</h2></Reveal><div className="faq-list reveal-block">{faqs.map(([q,a],i)=><details key={q}><summary><span>0{i+1}</span>{q}<b>+</b></summary><p>{a}</p></details>)}</div></section>
    </>
  )
}

function InnerPage({ type }) {
  const configs = {
    services: ['SERVICES','STRATEGY, CREATIVE, AND ADVERTISING — WORKING AS ONE SYSTEM.', 'Every service connects to a clearer business objective: generate qualified homeowner enquiries and create stronger growth opportunities.'],
    industries: ['INDUSTRIES','SPECIALIZATION BUILT AROUND REMODELING.', 'Our work is focused on the homeowners, projects, sales cycles, and competitive realities of remodeling businesses.'],
    about: ['ABOUT DGR MEDIA','WE BELIEVE GREAT MARKETING SHOULD CREATE REAL OPPORTUNITIES.', 'DGR MEDIA is a modern growth partner for ambitious remodeling businesses that want better marketing, more opportunities, and stronger customer acquisition.'],
    pricing: ['PRICING','DGR GROWTH PLAN','One focused monthly plan for strategy, advertising management, creative direction, and performance-oriented optimization.'],
    contact: ['CONTACT','LET’S BUILD SOMETHING THAT GROWS.', 'Tell us about your remodeling business and the growth opportunities you want to create.']
  }
  const [eyebrow,title,copy] = configs[type]
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} copy={copy} />
      {type === 'services' && <section className="services section"><div className="service-grid">{services.map(([n,t,c]) => <motion.article className="service-card" key={n} whileHover={{ y:-8 }}><span>{n}</span><div className="service-icon"><i/><i/><i/></div><h3>{t}</h3><p>{c}</p></motion.article>)}</div></section>}
      {type === 'industries' && <section className="industries section"><div className="industry-grid">{[['KITCHEN REMODELING','01','https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1200&q=85'],['BATHROOM REMODELING','02','https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=1200&q=85'],['HOME RENOVATION','03','https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85'],['CONSTRUCTION','04','https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=85']].map(([t,n,img])=><article className="industry-card" key={n}><img src={img} alt={`${t.toLowerCase()} project`} /><div><span>{n}</span><h3>{t}</h3></div></article>)}</div></section>}
      {type === 'about' && <section className="about-editorial section"><div><p className="eyebrow">OUR PHILOSOPHY</p><h2>STRATEGY BEFORE SPENDING.</h2></div><div><p>We believe digital marketing should be built around the real economics and opportunities of a business. That means understanding the services you offer, the homeowners you want to reach, and the customer journey that turns attention into enquiries.</p><p>Our role is to connect strategy, creative, advertising, websites, and continuous optimization into one purposeful growth system.</p></div></section>}
      {type === 'pricing' && <section className="pricing-preview section"><Reveal className="pricing-copy"><p className="eyebrow">DGR GROWTH</p><h2>$1,000 <small>/ MONTH</small></h2><p>Advertising budget is not included.</p><Link className="button button--orange" to="/free-audit">LET'S GROW YOUR BUSINESS <Arrow /></Link></Reveal><div className="included"><p>INCLUDES</p>{['Meta Ads Management','Advertising Strategy','Campaign Setup','Lead Generation Optimization','Creative Direction','Performance Monitoring','Monthly Reporting'].map(x=><div key={x}><span>✓</span>{x}</div>)}</div></section>}
      {type === 'contact' && <section className="contact-page section"><div><p className="eyebrow">START A CONVERSATION</p><h2>GET YOUR<br />FREE AD AUDIT.</h2><p>Share the details below. We’ll review your information and discuss the right next step.</p></div><AuditForm /></section>}
    </>
  )
}

function LegalPage({ type }) {
  const privacy = type === 'privacy'
  return <><PageHero eyebrow={privacy ? 'LEGAL' : 'TERMS'} title={privacy ? 'PRIVACY POLICY' : 'TERMS & CONDITIONS'} /><section className="legal section"><h2>{privacy ? 'Information handling' : 'Website terms'}</h2><p>{privacy ? 'This website is prepared to collect business enquiry information only when a visitor submits a form. Form data is used to respond to enquiries and should be routed through a configured, secure CRM or backend endpoint. Do not submit sensitive personal information.' : 'The information on this website is provided for general marketing information. Service scope, pricing, timelines, and campaign terms are agreed separately. No result is guaranteed unless expressly documented in a written agreement.'}</p><h2>{privacy ? 'Integrations and cookies' : 'Service information'}</h2><p>{privacy ? 'Analytics, advertising pixels, and CRM integrations may be added only with appropriate configuration and applicable notices. API keys and lead-routing credentials must remain on the server and must never be exposed in frontend code.' : 'Website content may change as services evolve. DGR MEDIA does not guarantee leads, revenue, or specific returns. Advertising spend is separate from the DGR Growth Plan.'}</p></section></>
}

function App() {
  const location = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.pathname])
  useEffect(() => {
    if (location.hash) setTimeout(() => document.querySelector(location.hash)?.scrollIntoView({ behavior: 'smooth' }), 100)
  }, [location])
  return (
    <>
      <Header />
      <AnimatePresence mode="wait"><motion.main key={location.pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<InnerPage type="services" />} />
          <Route path="/industries" element={<InnerPage type="industries" />} />
          <Route path="/about" element={<InnerPage type="about" />} />
          <Route path="/pricing" element={<InnerPage type="pricing" />} />
          <Route path="/contact" element={<InnerPage type="contact" />} />
          <Route path="/free-audit" element={<><PageHero eyebrow="FREE AD ACCOUNT AUDIT" title="UNLOCK YOUR ADVERTISING POTENTIAL." copy="Get a clear review of your strategy, targeting, creative, and lead-generation system." /><section className="audit-page section"><AuditForm /></section></>} />
          <Route path="/privacy-policy" element={<LegalPage type="privacy" />} />
          <Route path="/terms-and-conditions" element={<LegalPage type="terms" />} />
          <Route path="*" element={<PageHero eyebrow="404" title="PAGE NOT FOUND." copy="The page you requested does not exist." />} />
        </Routes>
      </motion.main></AnimatePresence>
      <Footer />
    </>
  )
}

export default App
