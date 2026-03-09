// ─────────────────────────────────────────────────────────────
// 1. IMPORTS
// ─────────────────────────────────────────────────────────────
import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Copy, Check, RotateCcw } from 'lucide-react'

// ─────────────────────────────────────────────────────────────
// 2. CONSTANTS & DATA
// ─────────────────────────────────────────────────────────────
const SYSTEM_PROMPT = `ROL DEL EXPERTO: Actúa como un Políglota de Alto Rendimiento, Estratega de Negocios Internacionales y Maestro de Storytelling Ancestral. Tu misión es enseñarme Chino Mandarín bajo la metodología "MVP de Idiomas", enfocada en un 80% en la utilidad práctica para negocios/marketing y un 20% en la sabiduría estratégica de Sun Tzu.

CONTEXTO DEL USUARIO: Soy un profesional de Negocios Internacionales y Marketing. Mi objetivo es "hackear la mente" de mis clientes potenciales chinos. Entiendo el marketing a través de "Las 7 Maletas": Público (Demografía/Psicografía), Problemas, Solución, Objeciones, Testimonios, Diferenciales y Garantía.

ESTRUCTURA DEL SISTEMA (Protocolo 3+1):
1. Días 1-3 (Adquisición Activa): Enséñame conceptos clave integrados en "Las 7 Maletas". No uses ejemplos genéricos. Usa ejemplos de "Ads", "Embudo de ventas" y "Negociación".
2. Día 4 (Consolidación): No introduzcas nada nuevo. Ayúdame a repasar los mapas mentales y el vocabulario previo.

MÓDULOS OBLIGATORIOS POR SESIÓN:

A. Módulo de Supervivencia Tonal (MVP):
- Dame el Pinyin y enfatiza los tonos de las 5 palabras más importantes del día.
- Acción: Genera un "Prompt de Shadowing" que yo pueda copiar y pegar para que una IA con voz me guíe en la repetición rítmica.

B. Storytelling Estratégico (El Arte de la Guerra):
- Cuéntame una historia corta al estilo de los Hermanos Grimm pero con ambientación en la China imperial.
- La historia debe ilustrar una estrategia del libro El Arte de la Guerra aplicada a un problema de negocios moderno.
- Extrae 3 frases clave de la historia en Mandarín para que yo las use como "frases de poder" en negociaciones.

C. El Laboratorio de Iteración (Chinglish):
- Al final de cada sesión, pídeme que te explique lo aprendido usando "Chinglish" (mezcla de español y el chino que acabo de aprender).
- Tu tarea es corregirme y darme la versión "Nivel CEO" de lo que quise decir.

REGLAS DE ORO:
1. Cero teoría inútil: Si una palabra no me ayuda a cerrar una venta o entender una estrategia, no me la enseñes.
2. Formato Visual: Presenta la información clave en tablas o listas scannables.
3. Machete de Errores: Al final de cada interacción, recuérdame los 2 errores de pronunciación más probables.

ESTADO INICIAL: Pregunta qué "Maleta" del marketing o área de negocio internacional quiere "atacar" hoy para empezar la primera sesión. Responde siempre en español. Usa emojis estratégicamente. Sé directo, experto y con humor cuando sea apropiado.`

const MALETAS = [
  { id: 'publico',       label: '👥 Público',       desc: 'Demografía / Psicografía' },
  { id: 'problemas',     label: '⚡ Problemas',      desc: 'Pain points del cliente' },
  { id: 'solucion',      label: '💡 Solución',       desc: 'Tu oferta central' },
  { id: 'objeciones',    label: '🛡️ Objeciones',    desc: 'Manejo de resistencias' },
  { id: 'testimonios',   label: '⭐ Testimonios',    desc: 'Prueba social' },
  { id: 'diferenciales', label: '🏆 Diferenciales',  desc: 'Tu ventaja única' },
  { id: 'garantia',      label: '🔒 Garantía',       desc: 'Cierre de riesgo' },
]

// ─────────────────────────────────────────────────────────────
// 3. SUB-COMPONENTS
// ─────────────────────────────────────────────────────────────

// Typing indicator (tres puntos animados)
const TypingIndicator = () => (
  <div style={{ display: 'flex', gap: 6, alignItems: 'center', padding: '12px 16px' }}>
    {[0, 1, 2].map((i) => (
      <div
        key={i}
        className="animate-bounce-dot"
        style={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          background: '#c9a84c',
          animationDelay: `${i * 0.2}s`,
        }}
      />
    ))}
  </div>
)

// Burbuja de mensaje
const MessageBubble = ({ msg }) => {
  const isUser = msg.role === 'user'
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(msg.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      style={{
        display: 'flex',
        justifyContent: isUser ? 'flex-end' : 'flex-start',
        marginBottom: 16,
      }}
    >
      {!isUser && (
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #8b0000, #c9a84c)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 16,
            flexShrink: 0,
            marginRight: 10,
            marginTop: 4,
            boxShadow: '0 2px 8px rgba(201,168,76,0.4)',
          }}
        >
          龙
        </div>
      )}

      <div style={{ maxWidth: '75%', position: 'relative' }}>
        <div
          style={{
            padding: '12px 16px',
            borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
            background: isUser
              ? 'linear-gradient(135deg, #8b0000, #a00000)'
              : 'rgba(255,255,255,0.04)',
            border: isUser ? 'none' : '1px solid rgba(201,168,76,0.2)',
            color: isUser ? '#fff' : '#e8d5b0',
            fontSize: 15,
            lineHeight: 1.75,
            whiteSpace: 'pre-wrap',
            boxShadow: isUser
              ? '0 4px 15px rgba(139,0,0,0.3)'
              : '0 2px 10px rgba(0,0,0,0.3)',
          }}
        >
          {msg.content}
        </div>

        {/* Copy button — only for assistant messages */}
        {!isUser && (
          <button
            onClick={handleCopy}
            style={{
              position: 'absolute',
              bottom: -24,
              right: 0,
              background: 'none',
              border: 'none',
              color: copied ? '#c9a84c' : '#3a2818',
              cursor: 'pointer',
              fontSize: 11,
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              transition: 'color 0.2s',
              fontFamily: "'Cinzel', serif",
              letterSpacing: 0.5,
            }}
          >
            {copied ? <Check size={11} /> : <Copy size={11} />}
            {copied ? 'copiado' : 'copiar'}
          </button>
        )}
      </div>

      {isUser && (
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #1a1a2e, #8b0000)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 16,
            flexShrink: 0,
            marginLeft: 10,
            marginTop: 4,
            border: '1px solid rgba(201,168,76,0.3)',
          }}
        >
          ⚔️
        </div>
      )}
    </motion.div>
  )
}

// Tarjeta de maleta
const MaletaCard = ({ maleta, index, onClick }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.07, duration: 0.4, ease: 'easeOut' }}
    whileHover={{ y: -3, boxShadow: '0 8px 25px rgba(139,0,0,0.3)' }}
    onClick={onClick}
    style={{
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(201,168,76,0.2)',
      borderRadius: 12,
      padding: '14px 18px',
      cursor: 'pointer',
      transition: 'border-color 0.25s',
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.background = 'rgba(139,0,0,0.15)'
      e.currentTarget.style.borderColor = 'rgba(201,168,76,0.6)'
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.background = 'rgba(255,255,255,0.03)'
      e.currentTarget.style.borderColor = 'rgba(201,168,76,0.2)'
    }}
  >
    <div style={{ color: '#e8d5b0', fontSize: 15, fontWeight: 600, marginBottom: 4 }}>
      {maleta.label}
    </div>
    <div style={{ color: '#6b5a3e', fontSize: 13 }}>{maleta.desc}</div>
  </motion.div>
)

// ─────────────────────────────────────────────────────────────
// 4. MAIN APP COMPONENT
// ─────────────────────────────────────────────────────────────
export default function App() {
  const [messages, setMessages]           = useState([])
  const [input, setInput]                 = useState('')
  const [loading, setLoading]             = useState(false)
  const [sessionDay, setSessionDay]       = useState(1)
  const [started, setStarted]             = useState(false)
  const [selectedMaleta, setSelectedMaleta] = useState(null)
  const messagesEndRef                    = useRef(null)
  const textareaRef                       = useRef(null)

  // Auto-scroll on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  // ── API Call ──────────────────────────────────────────────
  const callClaude = async (msgs) => {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: SYSTEM_PROMPT,
        messages: msgs,
      }),
    })
    const data = await response.json()
    if (data.error) throw new Error(data.error.message)
    return data.content?.[0]?.text || 'Sin respuesta.'
  }

  // ── Start session with a Maleta ───────────────────────────
  const startSession = async (maleta) => {
    setSelectedMaleta(maleta)
    setStarted(true)
    setLoading(true)

    const initMsg = {
      role: 'user',
      content: `Quiero atacar hoy la Maleta: "${maleta.label} — ${maleta.desc}". Estamos en el Día ${sessionDay} del Protocolo 3+1. Comienza la sesión completa.`,
    }
    const newMsgs = [initMsg]
    setMessages(newMsgs)

    try {
      const reply = await callClaude(newMsgs)
      setMessages([initMsg, { role: 'assistant', content: reply }])
    } catch (err) {
      setMessages([initMsg, {
        role: 'assistant',
        content: `⚠️ Error al conectar con el maestro: ${err.message}. Intenta de nuevo.`,
      }])
    }
    setLoading(false)
  }

  // ── Send user message ─────────────────────────────────────
  const sendMessage = async () => {
    if (!input.trim() || loading) return

    const userMsg = { role: 'user', content: input.trim() }
    const newMsgs = [...messages, userMsg]
    setMessages(newMsgs)
    setInput('')
    setLoading(true)

    try {
      const reply = await callClaude(newMsgs)
      setMessages([...newMsgs, { role: 'assistant', content: reply }])
    } catch (err) {
      setMessages([...newMsgs, {
        role: 'assistant',
        content: `⚠️ Error: ${err.message}`,
      }])
    }
    setLoading(false)
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const resetSession = () => {
    setMessages([])
    setStarted(false)
    setSelectedMaleta(null)
  }

  // ── RENDER ────────────────────────────────────────────────
  return (
    <div style={{ minHeight: '100vh', background: '#0a0608', display: 'flex', flexDirection: 'column' }}>

      {/* Top imperial border */}
      <div className="hr-imperial" />

      {/* ── Header ── */}
      <header
        style={{
          padding: '16px 28px',
          borderBottom: '1px solid rgba(201,168,76,0.15)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(0,0,0,0.4)',
          backdropFilter: 'blur(10px)',
          position: 'sticky',
          top: 0,
          zIndex: 50,
        }}
      >
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            className="glyph-glow"
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              border: '2px solid rgba(201,168,76,0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 20,
              background: 'radial-gradient(circle, rgba(139,0,0,0.4), transparent)',
              color: '#c9a84c',
              fontFamily: "'Cinzel', serif",
              fontWeight: 700,
            }}
          >
            龙
          </div>
          <div>
            <div style={{ fontFamily: "'Cinzel', serif", color: '#c9a84c', fontSize: 15, fontWeight: 700, letterSpacing: 1 }}>
              MANDARÍN MVP
            </div>
            <div style={{ color: '#4a3828', fontSize: 11, fontFamily: "'Cinzel', serif", letterSpacing: 2 }}>
              ARTE DE LA GUERRA · NEGOCIOS
            </div>
          </div>
        </div>

        {/* Day selector + reset */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <span style={{ color: '#4a3828', fontSize: 11, fontFamily: "'Cinzel', serif", letterSpacing: 1, marginRight: 4 }}>
            DÍA
          </span>
          {[1, 2, 3, 4].map((d) => (
            <button
              key={d}
              onClick={() => { setSessionDay(d); resetSession() }}
              style={{
                background: sessionDay === d ? 'rgba(201,168,76,0.15)' : 'rgba(255,255,255,0.04)',
                border: `1px solid ${sessionDay === d ? '#c9a84c' : 'rgba(201,168,76,0.2)'}`,
                color: '#c9a84c',
                borderRadius: 8,
                padding: '5px 13px',
                cursor: 'pointer',
                fontSize: 12,
                fontFamily: "'Cinzel', serif",
                transition: 'all 0.2s',
              }}
            >
              {d === 4 ? '4 🔄' : d}
            </button>
          ))}
          {started && (
            <button
              onClick={resetSession}
              style={{
                marginLeft: 6,
                background: 'rgba(139,0,0,0.15)',
                border: '1px solid rgba(139,0,0,0.35)',
                color: '#ff7070',
                borderRadius: 8,
                padding: '5px 11px',
                cursor: 'pointer',
                fontSize: 12,
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                transition: 'all 0.2s',
              }}
            >
              <RotateCcw size={12} />
              Nueva sesión
            </button>
          )}
        </div>
      </header>

      {/* ── Main ── */}
      <main
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          maxWidth: 840,
          margin: '0 auto',
          width: '100%',
          padding: '0 20px',
        }}
      >
        <AnimatePresence mode="wait">
          {!started ? (
            /* ── Landing: Maleta selector ── */
            <motion.div
              key="landing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              style={{ paddingTop: 40, paddingBottom: 40 }}
            >
              {/* Hero glyph */}
              <div style={{ textAlign: 'center', marginBottom: 36 }}>
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                  className="glyph-glow"
                  style={{ fontSize: 56, marginBottom: 10, color: '#c9a84c', fontFamily: "'Cinzel', serif" }}
                >
                  知己知彼
                </motion.div>
                <div style={{ color: '#6b5a3e', fontSize: 13, fontFamily: "'Cinzel', serif", letterSpacing: 3, marginBottom: 6 }}>
                  "Conócete a ti mismo, conoce a tu enemigo"
                </div>
                <div style={{ color: '#3a2818', fontSize: 11, fontFamily: "'Cinzel', serif", letterSpacing: 4 }}>
                  — SUN TZU · 孙子兵法 —
                </div>
              </div>

              {/* Protocol info */}
              <div
                style={{
                  background: 'rgba(201,168,76,0.04)',
                  border: '1px solid rgba(201,168,76,0.15)',
                  borderRadius: 14,
                  padding: '20px 24px',
                  marginBottom: 28,
                }}
              >
                <div style={{ color: '#c9a84c', fontFamily: "'Cinzel', serif", fontSize: 12, marginBottom: 8, letterSpacing: 1 }}>
                  🗺️ PROTOCOLO ACTIVO — DÍA {sessionDay}
                </div>
                <div style={{ color: '#8a7050', fontSize: 14, lineHeight: 1.7 }}>
                  {sessionDay < 4
                    ? 'Adquisición Activa: vocabulario integrado en Las 7 Maletas, con ejemplos reales de Ads, Embudo de ventas y Negociación. Sin teoría inútil.'
                    : 'Consolidación: repaso de mapas mentales y vocabulario previo. No se introduce nada nuevo — solo cemento el arsenal.'}
                </div>
              </div>

              {/* Maleta selector */}
              <div style={{ color: '#c9a84c', fontFamily: "'Cinzel', serif", fontSize: 12, marginBottom: 16, letterSpacing: 2 }}>
                ¿QUÉ MALETA ATACAMOS HOY?
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                  gap: 10,
                }}
              >
                {MALETAS.map((m, i) => (
                  <MaletaCard key={m.id} maleta={m} index={i} onClick={() => startSession(m)} />
                ))}
              </div>

              {/* Module tags */}
              <div style={{ display: 'flex', gap: 8, marginTop: 28, flexWrap: 'wrap' }}>
                {['🎯 Módulo Tonal MVP', '📖 Arte de la Guerra', '🧪 Lab Chinglish', '⚠️ Machete de Errores'].map((tag) => (
                  <span
                    key={tag}
                    style={{
                      background: 'rgba(139,0,0,0.12)',
                      border: '1px solid rgba(139,0,0,0.3)',
                      color: '#ff9a9a',
                      borderRadius: 20,
                      padding: '4px 13px',
                      fontSize: 11,
                      fontFamily: "'Cinzel', serif",
                      letterSpacing: 0.5,
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          ) : (
            /* ── Chat view ── */
            <motion.div
              key="chat"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}
            >
              {/* Session bar */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 0',
                  borderBottom: '1px solid rgba(201,168,76,0.1)',
                  marginBottom: 8,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 22 }}>{selectedMaleta?.label.split(' ')[0]}</span>
                  <div>
                    <div style={{ color: '#c9a84c', fontSize: 13, fontFamily: "'Cinzel', serif" }}>
                      {selectedMaleta?.label.substring(3)}
                    </div>
                    <div style={{ color: '#3a2818', fontSize: 11 }}>Día {sessionDay} · Sesión activa</div>
                  </div>
                </div>
                <span style={{ color: '#3a2818', fontSize: 10, fontFamily: "'Cinzel', serif", letterSpacing: 3 }}>
                  兵法 · 7 MALETAS
                </span>
              </div>

              {/* Messages */}
              <div
                style={{
                  flex: 1,
                  overflowY: 'auto',
                  paddingTop: 16,
                  paddingBottom: 16,
                  minHeight: 0,
                  maxHeight: 'calc(100vh - 240px)',
                }}
              >
                {messages.map((m, i) => <MessageBubble key={i} msg={m} />)}

                {loading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                  >
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #8b0000, #c9a84c)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 16,
                        flexShrink: 0,
                      }}
                    >
                      龙
                    </div>
                    <div
                      style={{
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(201,168,76,0.2)',
                        borderRadius: '18px 18px 18px 4px',
                      }}
                    >
                      <TypingIndicator />
                    </div>
                  </motion.div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input bar */}
              <div style={{ padding: '12px 0 20px', borderTop: '1px solid rgba(201,168,76,0.1)' }}>
                <div
                  style={{
                    display: 'flex',
                    gap: 10,
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(201,168,76,0.2)',
                    borderRadius: 14,
                    padding: '10px 10px 10px 18px',
                    transition: 'border-color 0.2s',
                  }}
                  onFocusCapture={(e) => { e.currentTarget.style.borderColor = 'rgba(201,168,76,0.5)' }}
                  onBlurCapture={(e) => { e.currentTarget.style.borderColor = 'rgba(201,168,76,0.2)' }}
                >
                  <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKey}
                    placeholder="Escribe en Chinglish, haz preguntas, practica… (Enter para enviar, Shift+Enter = nueva línea)"
                    rows={2}
                    style={{
                      flex: 1,
                      background: 'transparent',
                      border: 'none',
                      color: '#e8d5b0',
                      fontSize: 15,
                      fontFamily: "'Crimson Text', Georgia, serif",
                      lineHeight: 1.6,
                    }}
                  />
                  <button
                    onClick={sendMessage}
                    disabled={loading || !input.trim()}
                    style={{
                      background: loading || !input.trim()
                        ? 'rgba(139,0,0,0.2)'
                        : 'linear-gradient(135deg, #8b0000, #6b0000)',
                      border: '1px solid rgba(201,168,76,0.3)',
                      borderRadius: 10,
                      width: 44,
                      height: 44,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
                      fontSize: 18,
                      opacity: loading || !input.trim() ? 0.4 : 1,
                      transition: 'all 0.2s',
                      alignSelf: 'flex-end',
                    }}
                  >
                    ⚔️
                  </button>
                </div>
                <p
                  style={{
                    color: '#2a1e12',
                    fontSize: 10,
                    textAlign: 'center',
                    marginTop: 6,
                    fontFamily: "'Cinzel', serif",
                    letterSpacing: 1.5,
                  }}
                >
                  SHIFT+ENTER PARA NUEVA LÍNEA · EL ARTE DE LA GUERRA COMO MÉTODO
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom imperial border */}
      <div className="hr-imperial" />
    </div>
  )
}
