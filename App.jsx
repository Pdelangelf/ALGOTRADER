import { useState, useEffect, useRef, useCallback } from "react";

// ── CONSTANTES ────────────────────────────────────────────────────────────────
const CETE_RATE = 6.38;
const STORAGE_KEY = "algotrader_mx_v2";

const SIC_TICKERS = [
  { ticker:"NIKE",  name:"Nike Inc.",         sector:"Deportivo",      tags:["mundial","consumo","ropa deportiva"],   desc:"Sponsor oficial FIFA" },
  { ticker:"MAR",   name:"Marriott Intl.",    sector:"Hotelero",       tags:["turismo","mundial","hoteles"],          desc:"16 ciudades sede Mundial" },
  { ticker:"BKNG",  name:"Booking Holdings",  sector:"Turismo Digital",tags:["turismo","mundial","hoteles"],          desc:"Reservas mundialistas #1" },
  { ticker:"SBUX",  name:"Starbucks",         sector:"Restaurantes",   tags:["consumo","mundial","restaurantes"],     desc:"Top tráfico mundialista" },
  { ticker:"BUD",   name:"AB InBev",          sector:"Bebidas",        tags:["consumo","mundial","bebidas"],          desc:"Cerveza oficial FIFA" },
  { ticker:"VISA",  name:"Visa Inc.",         sector:"Pagos",          tags:["pagos","mundial","consumo"],            desc:"Sponsor global pagos" },
  { ticker:"DKNG",  name:"DraftKings",        sector:"Apuestas",       tags:["mundial","apuestas"],                   desc:"Apuestas deportivas torneo" },
  { ticker:"NVDA",  name:"Nvidia",            sector:"Tecnología",     tags:["ia","tecnología","semiconductores"],    desc:"#1 operada SIC · rally IA" },
  { ticker:"AAPL",  name:"Apple Inc.",        sector:"Tecnología",     tags:["tecnología","consumo","ia"],            desc:"Top 3 SIC México" },
  { ticker:"META",  name:"Meta Platforms",    sector:"Tecnología",     tags:["publicidad","mundial","ia"],            desc:"Publicidad mundialista + IA" },
  { ticker:"AMZN",  name:"Amazon",            sector:"Retail/Tech",    tags:["consumo","ia","tecnología"],            desc:"AWS + Prime Video" },
  { ticker:"H",     name:"Hyatt Hotels",      sector:"Hotelero",       tags:["turismo","mundial","hoteles"],          desc:"Alta exposición ciudades sede" },
];

const ETF_TICKERS = [
  { ticker:"JEPI",  name:"JPMorgan Equity Premium",  rendBase:8.53,  riesgo:3, frecuencia:"Mensual",    tipo:"Covered Call S&P500",     divisa:"USD", desc:"Dividendo mensual alto · baja volatilidad" },
  { ticker:"JEPQ",  name:"JPMorgan Nasdaq Premium",  rendBase:10.07, riesgo:4, frecuencia:"Mensual",    tipo:"Covered Call NASDAQ 100",  divisa:"USD", desc:"Máximo yield mensual · exposición tech" },
  { ticker:"SCHD",  name:"Schwab US Dividend",       rendBase:4.2,   riesgo:3, frecuencia:"Trimestral", tipo:"Dividendos Crecientes",    divisa:"USD", desc:"Calidad + crecimiento capital largo plazo" },
  { ticker:"SHV",   name:"iShares Short Treasury",   rendBase:5.1,   riesgo:1, frecuencia:"Mensual",    tipo:"Bonos Tesoro <1 año",      divisa:"USD", desc:"Muy líquido · cobertura dólar" },
  { ticker:"BIL",   name:"SPDR T-Bill 1-3m",         rendBase:5.0,   riesgo:1, frecuencia:"Mensual",    tipo:"T-Bills EUA",              divisa:"USD", desc:"Favorito institucional SIC México" },
  { ticker:"AGG",   name:"iShares US Aggregate",     rendBase:4.8,   riesgo:2, frecuencia:"Mensual",    tipo:"Bonos USA Diversificados",  divisa:"USD", desc:"Renta fija más diversificada del mundo" },
  { ticker:"IVV",   name:"iShares S&P 500",          rendBase:1.4,   riesgo:5, frecuencia:"Trimestral", tipo:"Índice S&P 500",           divisa:"USD", desc:"Top ETF SIC México · largo plazo" },
];

const BMV_DEFAULT = [
  { ticker:"GMEXICO B", sector:"Minería",        tags:["cobre","commodities"],             precio:0, variacion:0, titulos:0 },
  { ticker:"PE&OLES *", sector:"Minería",        tags:["plata","oro","commodities"],       precio:0, variacion:0, titulos:10 },
  { ticker:"FEMSA UBD", sector:"Consumo",        tags:["consumo","mundial"],               precio:0, variacion:0, titulos:0 },
  { ticker:"GFNORTE O", sector:"Financiero",     tags:["banco","tasas"],                   precio:0, variacion:0, titulos:25 },
  { ticker:"GAP B",     sector:"Aeroportuario",  tags:["turismo","mundial","aeropuertos"], precio:0, variacion:0, titulos:0 },
  { ticker:"WALMEX *",  sector:"Consumo",        tags:["retail","consumo","mundial"],      precio:0, variacion:0, titulos:0 },
  { ticker:"BIMBO A",   sector:"Consumo",        tags:["alimentos","consumo"],             precio:0, variacion:0, titulos:0 },
  { ticker:"AC *",      sector:"Consumo",        tags:["bebidas","consumo","mundial"],     precio:0, variacion:0, titulos:0 },
  { ticker:"ALSEA *",   sector:"Consumo",        tags:["restaurantes","mundial","turismo"],precio:0, variacion:0, titulos:0 },
  { ticker:"GRUMA B",   sector:"Alimentos",      tags:["exportación","maíz"],              precio:0, variacion:0, titulos:0 },
  { ticker:"VOLAR A",   sector:"Aerolíneas",     tags:["turismo","mundial","viajes"],      precio:0, variacion:0, titulos:0 },
  { ticker:"OMA B",     sector:"Aeroportuario",  tags:["turismo","mundial","aeropuertos"], precio:0, variacion:0, titulos:0 },
];

const EVENTS = [
  { id:1, label:"⚽ Mundial 2026",  impact:["turismo","consumo","retail","restaurantes","aeropuertos","viajes","mundial","hoteles","bebidas","ropa deportiva","publicidad","apuestas"], color:"#22c55e", type:"positive" },
  { id:2, label:"🌍 Medio Oriente", impact:["oro","plata","commodities"], color:"#f59e0b", type:"mixed" },
  { id:3, label:"📋 T-MEC",         impact:["exportación","manufactura","infraestructura"], color:"#3b82f6", type:"positive" },
  { id:4, label:"📉 PIB débil MX",  impact:["banco","tasas","financiero"], color:"#ef4444", type:"negative" },
  { id:5, label:"💵 USD/MXN alto",  impact:["exportación","commodities","cobre","tecnología","ia"], color:"#8b5cf6", type:"positive" },
  { id:6, label:"🤖 Rally IA",      impact:["ia","tecnología","semiconductores","publicidad","pagos"], color:"#06b6d4", type:"positive" },
];

// ── UTILS ─────────────────────────────────────────────────────────────────────
function scoreItem(tags, activeEvents) {
  let score = 45;
  activeEvents.forEach(evId => {
    const ev = EVENTS.find(e => e.id === evId);
    if (!ev) return;
    const overlap = (tags||[]).filter(t => ev.impact.includes(t)).length;
    if (overlap > 0) {
      if (ev.type==="positive") score += overlap * 13;
      else if (ev.type==="negative") score -= overlap * 11;
      else score += overlap * 3;
    }
  });
  return Math.max(0, Math.min(100, score));
}

function getSeñal(score, variacion) {
  if (score >= 72 && variacion < -1.5) return { label:"🚀 COMPRAR YA", color:"#22c55e", bg:"#052010", border:"#22c55e44" };
  if (score >= 72)                      return { label:"✅ COMPRAR",    color:"#22c55e", bg:"#052010", border:"#22c55e33" };
  if (score >= 55)                      return { label:"⏳ ESPERAR",    color:"#f59e0b", bg:"#120a00", border:"#f59e0b33" };
  return                                         { label:"🚫 EVITAR",    color:"#ef4444", bg:"#120000", border:"#ef444433" };
}

function loadStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function saveStorage(data) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
}

// ── COMPONENTES ───────────────────────────────────────────────────────────────
function ScoreBar({ score }) {
  const c = score>=72?"#22c55e":score>=55?"#f59e0b":"#ef4444";
  return (
    <div style={{width:"100%",background:"#1a2744",borderRadius:4,height:5,overflow:"hidden"}}>
      <div style={{width:`${score}%`,background:c,height:"100%",borderRadius:4,transition:"width 0.6s ease"}}/>
    </div>
  );
}

function RiskDots({ level }) {
  return (
    <div style={{display:"flex",gap:2}}>
      {[1,2,3,4,5].map(i=>(
        <div key={i} style={{width:6,height:6,borderRadius:"50%",
          background:i<=level?(level<=2?"#22c55e":level<=3?"#f59e0b":"#ef4444"):"#1a2744"}}/>
      ))}
    </div>
  );
}

function PriceTag({ price, change, loading }) {
  if (loading) return <span style={{fontSize:10,color:"#334155",fontFamily:"monospace"}}>cargando...</span>;
  if (!price)  return <span style={{fontSize:10,color:"#334155"}}>—</span>;
  return (
    <div style={{textAlign:"right"}}>
      <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:13,fontWeight:700,color:"#f1f5f9"}}>${price.toFixed(2)}</div>
      <div style={{fontSize:10,fontWeight:700,color:change>=0?"#22c55e":"#ef4444"}}>{change>=0?"+":""}{change?.toFixed(2)}%</div>
    </div>
  );
}

function MktBadge({ market }) {
  const cfg = {
    ETF: { bg:"#1a0b33", color:"#c084fc", border:"#6d28d9" },
    SIC: { bg:"#1a1033", color:"#a78bfa", border:"#4c1d95" },
    BMV: { bg:"#1e3a5f", color:"#38bdf8", border:"#1e3a5f" },
  };
  const c = cfg[market]||cfg.BMV;
  return <span style={{fontSize:9,fontWeight:700,padding:"1px 6px",borderRadius:4,letterSpacing:1,background:c.bg,color:c.color,border:`1px solid ${c.border}`}}>{market}</span>;
}

// ── APP ───────────────────────────────────────────────────────────────────────
export default function App() {
  // Cargar estado guardado
  const saved = loadStorage();

  const [apiKey,      setApiKey]      = useState(saved?.apiKey || "");
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [apiKeySet,   setApiKeySet]   = useState(!!(saved?.apiKey));
  const [activeEvents,setActiveEvents]= useState(saved?.activeEvents || [1,2,3,6]);
  const [bmvPortfolio,setBmvPortfolio]= useState(saved?.bmvPortfolio || BMV_DEFAULT);
  const [activeTab,   setActiveTab]   = useState("señales");

  const [prices,       setPrices]       = useState({});
  const [loadingPrices,setLoadingPrices]= useState(false);
  const [lastUpdate,   setLastUpdate]   = useState(null);
  const [fetchError,   setFetchError]   = useState("");

  const [chat,       setChat]       = useState([{role:"assistant", text:"¡Bienvenido a AlgoTrader MX! Tu portafolio y API key se guardan automáticamente en este dispositivo. Ingresa tu key de Finnhub para activar precios en tiempo real, o actualiza tus precios BMV manualmente. ¿En qué te ayudo hoy?"}]);
  const [chatInput,  setChatInput]  = useState("");
  const [chatLoading,setChatLoading]= useState(false);
  const [editingBMV, setEditingBMV] = useState(null);
  const chatEndRef = useRef(null);

  // Guardar en localStorage cada vez que cambia algo importante
  useEffect(() => {
    saveStorage({ apiKey, activeEvents, bmvPortfolio });
  }, [apiKey, activeEvents, bmvPortfolio]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({behavior:"smooth"});
  }, [chat]);

  // ── FETCH FINNHUB ──────────────────────────────────────────────────────────
  const fetchPrices = useCallback(async (key) => {
    if (!key) return;
    setLoadingPrices(true);
    setFetchError("");
    const all = [...SIC_TICKERS.map(t=>t.ticker), ...ETF_TICKERS.map(t=>t.ticker)];
    const results = {};
    await Promise.all(all.map(async ticker => {
      try {
        const r = await fetch(`https://finnhub.io/api/v1/quote?symbol=${ticker}&token=${key}`);
        const d = await r.json();
        if (d.c && d.c > 0) results[ticker] = { price:d.c, change:d.dp, open:d.o, high:d.h, low:d.l, prev:d.pc };
      } catch {}
    }));
    if (Object.keys(results).length === 0) {
      setFetchError("API key inválida o sin conexión. Verifica en finnhub.io");
    } else {
      setPrices(results);
      setLastUpdate(new Date().toLocaleTimeString("es-MX"));
    }
    setLoadingPrices(false);
  }, []);

  useEffect(() => {
    if (apiKey) {
      fetchPrices(apiKey);
      const iv = setInterval(() => fetchPrices(apiKey), 60000);
      return () => clearInterval(iv);
    }
  }, [apiKey, fetchPrices]);

  function activateKey(key) {
    const k = key.trim();
    if (!k) return;
    setApiKey(k);
    setApiKeySet(true);
  }

  // ── SEÑALES ────────────────────────────────────────────────────────────────
  const allSignals = [
    ...bmvPortfolio.map(e => {
      const score = scoreItem(e.tags, activeEvents);
      return { ...e, market:"BMV", score, señal:getSeñal(score, e.variacion) };
    }),
    ...SIC_TICKERS.map(e => {
      const score = scoreItem(e.tags, activeEvents);
      const p = prices[e.ticker];
      return { ...e, market:"SIC", score, señal:getSeñal(score, p?.change||0), precio:p?.price||0, variacion:p?.change||0 };
    }),
    ...ETF_TICKERS.map(e => {
      const score = scoreItem(["conservador","dividendos"], activeEvents);
      const p = prices[e.ticker];
      return { ...e, market:"ETF", score, señal:getSeñal(score, p?.change||0), precio:p?.price||0, variacion:p?.change||0, supera:e.rendBase>CETE_RATE, tags:["conservador"] };
    }),
  ].sort((a,b) => b.score - a.score);

  const topComprar = allSignals.filter(s => s.señal.label.includes("COMPRAR")).slice(0, 6);
  const topEtfs    = allSignals.filter(s => s.market==="ETF" && s.supera);

  // ── CHAT ───────────────────────────────────────────────────────────────────
  async function sendChat() {
    if (!chatInput.trim() || chatLoading) return;
    const msg = chatInput.trim();
    setChatInput("");
    setChat(p => [...p, {role:"user", text:msg}]);
    setChatLoading(true);
    const topStr   = topComprar.slice(0,4).map(s=>`${s.ticker}(${s.score} ${s.señal.label})`).join(", ");
    const evStr    = EVENTS.filter(e=>activeEvents.includes(e.id)).map(e=>e.label).join(", ");
    const bmvStr   = bmvPortfolio.filter(e=>e.precio>0).map(e=>`${e.ticker}:$${e.precio}(${e.variacion>0?"+":""}${e.variacion}%,${e.titulos}tít)`).join(", ");
    const etfStr   = ETF_TICKERS.map(e=>`${e.ticker}:${e.rendBase}%`).join(", ");
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:800,
          tools:[{type:"web_search_20250305",name:"web_search"}],
          system:`Eres AlgoTrader MX, asesor algorítmico de trading para BMV, SIC y ETFs conservadores.
Fecha actual: ${new Date().toLocaleDateString("es-MX")} · CETE 28d: ${CETE_RATE}% · Banxico ~7%
Eventos activos: ${evStr}
Top señales hoy: ${topStr || "ninguna aún"}
Portafolio BMV del usuario: ${bmvStr || "sin precios ingresados"}
ETFs disponibles: ${etfStr}
Mundial FIFA 2026 inicia en ~9 días · USD/MXN ~17.29
Responde en español, conciso (máx 3 párrafos), con tickers en mayúsculas.
Usa búsqueda web si necesitas datos actuales. No eres asesor financiero oficial, siempre advierte.`,
          messages:[
            ...chat.slice(-8).map(m=>({role:m.role==="assistant"?"assistant":"user",content:m.text})),
            {role:"user", content:msg}
          ]
        })
      });
      const data = await res.json();
      const text = data.content?.filter(b=>b.type==="text").map(b=>b.text).join("\n").trim();
      setChat(p => [...p, {role:"assistant", text:text||"Sin respuesta."}]);
    } catch {
      setChat(p => [...p, {role:"assistant", text:"Error de conexión con la IA."}]);
    }
    setChatLoading(false);
  }

  // ── ESTILOS ────────────────────────────────────────────────────────────────
  const C = {
    root:     { minHeight:"100vh", background:"#020912", color:"#e2e8f0", fontFamily:"'DM Sans',sans-serif", overflowX:"hidden" },
    header:   { background:"linear-gradient(90deg,#020912,#0a1628,#020912)", borderBottom:"1px solid #1e3a5f33", padding:"11px 16px", display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:100, flexWrap:"wrap", gap:8 },
    tabs:     { display:"flex", gap:2, padding:"8px 16px 0", borderBottom:"1px solid #1a2744", overflowX:"auto" },
    tab:      (a) => ({ padding:"6px 12px", borderRadius:"8px 8px 0 0", cursor:"pointer", fontSize:11, fontWeight:700, color:a?"#38bdf8":"#475569", background:a?"#0d1f3c":"transparent", border:a?"1px solid #1e3a5f":"1px solid transparent", borderBottom:a?"1px solid #0d1f3c":"none", marginBottom:-1, whiteSpace:"nowrap", transition:"all 0.2s" }),
    main:     { padding:"14px 16px", display:"flex", gap:14, maxWidth:1400, margin:"0 auto" },
    left:     { flex:1, display:"flex", flexDirection:"column", gap:12, minWidth:0 },
    right:    { width:300, display:"flex", flexDirection:"column", gap:12, flexShrink:0 },
    card:     { background:"#0d1f3c", border:"1px solid #1e3a5f33", borderRadius:14, padding:14 },
    st:       { fontSize:10, fontWeight:700, color:"#38bdf8", letterSpacing:2, textTransform:"uppercase", marginBottom:10 },
    pill:     (a,c) => ({ display:"inline-flex", alignItems:"center", gap:4, padding:"4px 10px", borderRadius:20, cursor:"pointer", fontSize:11, fontWeight:600, border:`1px solid ${a?c:"#1e3a5f"}`, background:a?c+"18":"#06111f", color:a?c:"#475569", transition:"all 0.2s", userSelect:"none" }),
    dot:      (c) => ({ width:6, height:6, borderRadius:"50%", background:c, boxShadow:`0 0 5px ${c}` }),
    bubble:   (r) => ({ maxWidth:"88%", padding:"9px 12px", borderRadius:r==="user"?"14px 14px 4px 14px":"14px 14px 14px 4px", background:r==="user"?"#1e3a5f":"#06111f", fontSize:12, lineHeight:1.65, color:r==="user"?"#bae6fd":"#e2e8f0", alignSelf:r==="user"?"flex-end":"flex-start", border:r==="user"?"none":"1px solid #1e3a5f33" }),
    inp:      { background:"#06111f", border:"1px solid #1e3a5f", borderRadius:9, padding:"9px 12px", color:"#e2e8f0", fontSize:12, outline:"none", fontFamily:"inherit", width:"100%", boxSizing:"border-box" },
    btn:      (bg) => ({ background:bg||"linear-gradient(135deg,#0ea5e9,#3b82f6)", border:"none", borderRadius:9, padding:"9px 14px", color:"#fff", cursor:"pointer", fontSize:12, fontWeight:700, transition:"opacity 0.2s" }),
  };

  // ── RENDER ─────────────────────────────────────────────────────────────────
  return (
    <div style={C.root}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet"/>

      {/* HEADER */}
      <div style={C.header}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:32,height:32,background:"linear-gradient(135deg,#0ea5e9,#6366f1)",borderRadius:9,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,boxShadow:"0 0 18px #3b82f640",flexShrink:0}}>⚡</div>
          <div>
            <div style={{fontSize:15,fontWeight:800,color:"#f1f5f9",letterSpacing:-0.5}}>AlgoTrader MX</div>
            <div style={{fontSize:9,color:"#475569",letterSpacing:1,textTransform:"uppercase"}}>BMV · SIC · ETFs · IA</div>
          </div>
        </div>
        <div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
          {[["CETE",`${CETE_RATE}%`,"#f59e0b"],["USD/MXN","17.29","#22c55e"],["⚽","~9 días","#22c55e"]].map(([l,v,c])=>(
            <div key={l} style={{textAlign:"center"}}>
              <div style={{fontSize:9,color:"#334155"}}>{l}</div>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:12,fontWeight:700,color:c}}>{v}</div>
            </div>
          ))}
          <div style={{display:"flex",alignItems:"center",gap:5,background:"#06111f",borderRadius:8,padding:"5px 10px",border:`1px solid ${apiKeySet?"#22c55e33":"#ef444433"}`}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:apiKeySet?"#22c55e":"#ef4444",boxShadow:`0 0 6px ${apiKeySet?"#22c55e":"#ef4444"}`}}/>
            <span style={{fontSize:10,fontWeight:700,color:apiKeySet?"#22c55e":"#ef4444"}}>{apiKeySet?`⚡ Live`:"Sin key"}</span>
          </div>
          {apiKeySet && (
            <button onClick={()=>fetchPrices(apiKey)} disabled={loadingPrices}
              style={{...C.btn(),padding:"6px 10px",fontSize:10}}>
              {loadingPrices?"⟳...":"↻ Update"}
            </button>
          )}
        </div>
      </div>

      {/* TABS */}
      <div style={C.tabs}>
        {[["señales","⚡ Señales"],["bmv","🇲🇽 BMV"],["sic","🇺🇸 SIC"],["etfs","🛡️ ETFs"],["chat","💬 IA"]].map(([t,l])=>(
          <div key={t} style={C.tab(activeTab===t)} onClick={()=>setActiveTab(t)}>{l}</div>
        ))}
      </div>

      <div style={C.main}>
        <div style={C.left}>

          {/* API KEY */}
          {!apiKeySet && (
            <div style={{...C.card,border:"1px solid #f59e0b44",background:"linear-gradient(135deg,#0d1f3c,#1a0f00)"}}>
              <div style={C.st}>🔑 Activar Precios en Tiempo Real · Finnhub</div>
              <div style={{fontSize:11,color:"#94a3b8",marginBottom:10,lineHeight:1.6}}>
                Regístrate gratis en <b style={{color:"#38bdf8"}}>finnhub.io/register</b> → copia tu API key → pégala aquí.<br/>
                Se guarda automáticamente en este dispositivo. Solo lo haces una vez.
              </div>
              <div style={{display:"flex",gap:8}}>
                <input style={{...C.inp,flex:1,fontFamily:"'JetBrains Mono',monospace",letterSpacing:1}}
                  value={apiKeyInput} onChange={e=>setApiKeyInput(e.target.value)}
                  placeholder="Pega tu API key de Finnhub aquí..."
                  onKeyDown={e=>e.key==="Enter"&&activateKey(apiKeyInput)}/>
                <button style={C.btn()} onClick={()=>activateKey(apiKeyInput)}>Activar ⚡</button>
              </div>
              {fetchError && <div style={{marginTop:8,fontSize:11,color:"#ef4444"}}>{fetchError}</div>}
            </div>
          )}

          {/* CATALIZADORES */}
          <div style={C.card}>
            <div style={C.st}>⚡ Catalizadores · Se guardan automáticamente</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
              {EVENTS.map(ev=>(
                <div key={ev.id} style={C.pill(activeEvents.includes(ev.id),ev.color)}
                  onClick={()=>setActiveEvents(p=>p.includes(ev.id)?p.filter(x=>x!==ev.id):[...p,ev.id])}>
                  <div style={C.dot(ev.color)}/>{ev.label}
                </div>
              ))}
            </div>
          </div>

          {/* ── SEÑALES TAB ─────────────────────────────────────────── */}
          {activeTab==="señales" && (
            <>
              <div style={C.card}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
                  <div style={C.st}>🚀 Top Señales de Compra</div>
                  {lastUpdate&&<div style={{fontSize:10,color:"#22c55e"}}>⚡ {lastUpdate}</div>}
                </div>
                {topComprar.length===0
                  ? <div style={{color:"#334155",fontSize:12}}>Activa catalizadores para ver señales.</div>
                  : <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))",gap:10}}>
                    {topComprar.map((s,i)=>(
                      <div key={`${s.ticker}-${i}`} style={{background:s.señal.bg,border:`1px solid ${s.señal.border}`,borderRadius:12,padding:"12px"}}>
                        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:5}}>
                          <div>
                            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:13,fontWeight:700,color:"#f1f5f9"}}>{s.ticker}</div>
                            <div style={{fontSize:10,color:"#475569"}}>{s.name||s.sector}</div>
                          </div>
                          <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:3}}>
                            <MktBadge market={s.market}/>
                            <PriceTag price={s.precio} change={s.variacion} loading={false}/>
                          </div>
                        </div>
                        {s.desc&&<div style={{fontSize:10,color:"#334155",marginBottom:5,lineHeight:1.4}}>{s.desc}</div>}
                        <ScoreBar score={s.score}/>
                        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:6}}>
                          <span style={{fontSize:11,fontWeight:800,color:s.señal.color}}>{s.señal.label}</span>
                          <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:12,fontWeight:700,color:s.señal.color}}>{s.score}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                }
              </div>

              {/* ETFs vs CETE */}
              <div style={{...C.card,border:"1px solid #22c55e22",background:"linear-gradient(135deg,#0d1f3c,#051a0a)"}}>
                <div style={C.st}>🛡️ ETFs que superan CETE ({CETE_RATE}%)</div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(130px,1fr))",gap:8}}>
                  {topEtfs.map(etf=>(
                    <div key={etf.ticker} style={{background:"#06111f",borderRadius:10,padding:"10px 12px",border:"1px solid #22c55e22",textAlign:"center"}}>
                      <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:13,fontWeight:700,color:"#f1f5f9"}}>{etf.ticker}</div>
                      <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:20,fontWeight:800,color:"#22c55e",margin:"4px 0"}}>{etf.rendBase}%</div>
                      <div style={{fontSize:10,color:"#22c55e",fontWeight:700}}>+{(etf.rendBase-CETE_RATE).toFixed(2)}pp</div>
                      {prices[etf.ticker]&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:"#94a3b8",marginTop:2}}>${prices[etf.ticker].price.toFixed(2)}</div>}
                      <div style={{fontSize:9,color:"#334155",marginTop:2}}>📅 {etf.frecuencia}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Ranking completo */}
              <div style={C.card}>
                <div style={C.st}>📋 Ranking Completo · {allSignals.length} activos</div>
                {allSignals.map((s,i)=>(
                  <div key={`rank-${s.ticker}-${i}`} style={{display:"flex",alignItems:"center",gap:8,padding:"6px 0",borderBottom:i===allSignals.length-1?"none":"1px solid #0a1628"}}>
                    <span style={{width:14,fontSize:9,color:"#1e3a5f",textAlign:"right",flexShrink:0}}>{i+1}</span>
                    <MktBadge market={s.market}/>
                    <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,fontWeight:700,color:"#f1f5f9",width:70,flexShrink:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{s.ticker}</span>
                    <div style={{flex:1}}><ScoreBar score={s.score}/></div>
                    <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,fontWeight:700,color:s.señal.color,width:22,textAlign:"right",flexShrink:0}}>{s.score}</span>
                    <span style={{fontSize:10,fontWeight:800,color:s.señal.color,width:86,textAlign:"right",flexShrink:0}}>{s.señal.label}</span>
                    {s.precio>0&&<PriceTag price={s.precio} change={s.variacion} loading={false}/>}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ── BMV TAB ─────────────────────────────────────────────── */}
          {activeTab==="bmv" && (
            <div style={C.card}>
              <div style={C.st}>🇲🇽 Portafolio BMV · Se guarda en tu dispositivo</div>
              <div style={{fontSize:11,color:"#475569",marginBottom:12,lineHeight:1.5}}>
                Abre Actinver Trade o GBM+ · ingresa precio, variación y títulos · el algoritmo genera la señal al instante.
              </div>
              {bmvPortfolio.map((e,i)=>{
                const score = scoreItem(e.tags, activeEvents);
                const s = getSeñal(score, e.variacion);
                const editing = editingBMV===i;
                return (
                  <div key={e.ticker} style={{background:"#06111f",borderRadius:10,padding:"10px 12px",marginBottom:8,border:`1px solid ${e.precio>0?s.border:"#1e3a5f22"}`}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                      <div style={{display:"flex",alignItems:"center",gap:8}}>
                        <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:12,fontWeight:700,color:"#f1f5f9"}}>{e.ticker}</span>
                        {e.titulos>0&&<span style={{fontSize:9,background:"#1e3a5f",color:"#38bdf8",padding:"1px 6px",borderRadius:4,fontWeight:700}}>{e.titulos} tít.</span>}
                        <span style={{fontSize:10,color:"#334155"}}>{e.sector}</span>
                      </div>
                      <div style={{display:"flex",alignItems:"center",gap:8}}>
                        {e.precio>0&&<>
                          <PriceTag price={e.precio} change={e.variacion} loading={false}/>
                          <span style={{fontSize:10,fontWeight:800,color:s.color}}>{s.label}</span>
                        </>}
                        <button onClick={()=>setEditingBMV(editing?null:i)}
                          style={{background:editing?"#1e3a5f22":"#0ea5e922",border:`1px solid ${editing?"#1e3a5f":"#0ea5e9"}`,borderRadius:6,padding:"4px 9px",color:editing?"#475569":"#38bdf8",fontSize:10,cursor:"pointer",fontWeight:700}}>
                          {editing?"✓ Ok":"✏️"}
                        </button>
                      </div>
                    </div>
                    {editing&&(
                      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginTop:10}}>
                        {[["Precio $MXN","precio","ej: 210.39"],["Variación %","variacion","ej: -1.70"],["Títulos","titulos","ej: 25"]].map(([label,key,ph])=>(
                          <div key={key}>
                            <div style={{fontSize:10,color:"#475569",marginBottom:4}}>{label}</div>
                            <input type="number" placeholder={ph} value={e[key]||""}
                              onChange={ev=>{
                                const val = parseFloat(ev.target.value)||0;
                                setBmvPortfolio(p=>p.map((x,idx)=>idx===i?{...x,[key]:val}:x));
                              }}
                              style={{...C.inp,fontFamily:"'JetBrains Mono',monospace"}}/>
                          </div>
                        ))}
                      </div>
                    )}
                    {e.precio>0&&<div style={{marginTop:8}}><ScoreBar score={score}/></div>}
                  </div>
                );
              })}
            </div>
          )}

          {/* ── SIC TAB ─────────────────────────────────────────────── */}
          {activeTab==="sic" && (
            <div style={C.card}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
                <div style={C.st}>🇺🇸 Acciones SIC · Tiempo Real Finnhub</div>
                {lastUpdate&&<div style={{fontSize:10,color:"#22c55e"}}>⚡ {lastUpdate}</div>}
              </div>
              {!apiKeySet&&<div style={{padding:"10px",background:"#06111f",borderRadius:8,fontSize:11,color:"#f59e0b",border:"1px solid #f59e0b22",marginBottom:12}}>⚠️ Ingresa tu API key de Finnhub para ver precios en tiempo real.</div>}
              {SIC_TICKERS.map((e,i)=>{
                const score = scoreItem(e.tags, activeEvents);
                const p = prices[e.ticker];
                const s = getSeñal(score, p?.change||0);
                return (
                  <div key={e.ticker} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:i===SIC_TICKERS.length-1?"none":"1px solid #0a1628"}}>
                    <div style={{width:55,flexShrink:0}}>
                      <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:12,fontWeight:700,color:"#f1f5f9"}}>{e.ticker}</div>
                      <div style={{fontSize:9,color:"#475569"}}>{e.sector}</div>
                    </div>
                    <div style={{flex:1}}>
                      <div style={{fontSize:10,color:"#334155",marginBottom:3}}>{e.desc}</div>
                      <ScoreBar score={score}/>
                    </div>
                    <PriceTag price={p?.price} change={p?.change} loading={loadingPrices}/>
                    <span style={{fontSize:10,fontWeight:800,color:s.color,width:86,textAlign:"right",flexShrink:0}}>{s.label}</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* ── ETFs TAB ─────────────────────────────────────────────── */}
          {activeTab==="etfs" && (
            <div style={C.card}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
                <div style={C.st}>🛡️ ETFs Conservadores vs CETE {CETE_RATE}%</div>
                {lastUpdate&&<div style={{fontSize:10,color:"#22c55e"}}>⚡ {lastUpdate}</div>}
              </div>
              {ETF_TICKERS.map(etf=>{
                const p = prices[etf.ticker];
                const supera = etf.rendBase > CETE_RATE;
                const diff = (etf.rendBase - CETE_RATE).toFixed(2);
                return (
                  <div key={etf.ticker} style={{background:"#06111f",borderRadius:10,padding:"12px",marginBottom:8,border:`1px solid ${supera?"#22c55e22":"#1e3a5f22"}`}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:6}}>
                      <div>
                        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:2}}>
                          <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:13,fontWeight:700,color:"#f1f5f9"}}>{etf.ticker}</span>
                          <span style={{fontSize:9,fontWeight:700,padding:"1px 6px",borderRadius:4,background:"#1a0b33",color:"#c084fc",border:"1px solid #6d28d9"}}>ETF USD</span>
                        </div>
                        <div style={{fontSize:11,color:"#64748b"}}>{etf.tipo}</div>
                      </div>
                      <div style={{textAlign:"right"}}>
                        <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:18,fontWeight:800,color:supera?"#22c55e":"#94a3b8"}}>{etf.rendBase}%</div>
                        <div style={{fontSize:10,fontWeight:700,color:supera?"#22c55e":"#ef4444"}}>{supera?`▲ +${diff}pp`:`▼ ${diff}pp`} vs CETE</div>
                        {p&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:"#94a3b8",marginTop:2}}>${p.price.toFixed(2)} <span style={{color:p.change>=0?"#22c55e":"#ef4444"}}>{p.change>=0?"+":""}{p.change?.toFixed(2)}%</span></div>}
                      </div>
                    </div>
                    <div style={{fontSize:11,color:"#475569",marginBottom:8,lineHeight:1.5}}>{etf.desc}</div>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                      <div style={{display:"flex",alignItems:"center",gap:8}}>
                        <RiskDots level={etf.riesgo}/>
                        <span style={{fontSize:10,color:"#475569"}}>Riesgo {etf.riesgo}/5</span>
                        <span style={{fontSize:9,color:"#334155",background:"#0a1628",padding:"1px 5px",borderRadius:4}}>📅 {etf.frecuencia}</span>
                      </div>
                      <span style={{fontSize:10,fontWeight:700,background:supera?"#22c55e18":"#1e3a5f",color:supera?"#22c55e":"#475569",padding:"2px 8px",borderRadius:10}}>{supera?"✅ Supera CETE":"↓ Bajo CETE"}</span>
                    </div>
                    <div style={{position:"relative",width:"100%",background:"#1a2744",borderRadius:4,height:6,overflow:"hidden"}}>
                      <div style={{position:"absolute",left:0,top:0,width:`${Math.min((CETE_RATE/12)*100,100)}%`,background:"#f59e0b44",height:"100%"}}/>
                      <div style={{position:"absolute",left:0,top:0,width:`${Math.min((etf.rendBase/12)*100,100)}%`,background:supera?"#22c55e":"#475569",height:"100%",borderRadius:4}}/>
                    </div>
                    <div style={{display:"flex",justifyContent:"space-between",fontSize:9,color:"#1e3a5f",marginTop:2}}>
                      <span>0%</span><span style={{color:"#f59e0b"}}>CETE {CETE_RATE}%</span><span>12%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ── RIGHT PANEL ──────────────────────────────────────────────── */}
        <div style={C.right}>

          {/* CHAT */}
          <div style={{...C.card,display:"flex",flexDirection:"column"}}>
            <div style={C.st}>💬 Asesor IA</div>
            <div style={{overflowY:"auto",display:"flex",flexDirection:"column",gap:8,maxHeight:360,paddingRight:2,marginBottom:10}}>
              {chat.map((m,i)=><div key={i} style={C.bubble(m.role)}>{m.text}</div>)}
              {chatLoading&&<div style={{...C.bubble("assistant"),color:"#1e3a5f"}}>Analizando...</div>}
              <div ref={chatEndRef}/>
            </div>
            <div style={{display:"flex",gap:6}}>
              <input style={{...C.inp,flex:1}} value={chatInput} onChange={e=>setChatInput(e.target.value)}
                onKeyDown={e=>e.key==="Enter"&&sendChat()} placeholder="¿Compro JEPQ hoy?"/>
              <button onClick={sendChat} disabled={chatLoading} style={C.btn()}>➤</button>
            </div>
            <div style={{marginTop:5,fontSize:9,color:"#1e3a5f",lineHeight:1.5}}>
              "Arma un portafolio 60/40" · "¿JEPI o CETE?" · "¿Cuándo entrar a PE&OLES?"
            </div>
          </div>

          {/* MERCADO */}
          <div style={C.card}>
            <div style={C.st}>📡 Mercado Hoy</div>
            {[
              ["IPC BMV","67,450 ▼1.13%","#ef4444"],
              ["CETE 28d",`${CETE_RATE}% · Banxico ~7%`,"#f59e0b"],
              ["USD/MXN","17.29 ▼0.20%","#22c55e"],
              ["Oro","$4,515 ▲1.08%","#22c55e"],
              ["Petróleo WTI","$92.56 ▼3.60%","#ef4444"],
              ["Dow Jones","51,427 ▲1.46%","#22c55e"],
              ["VIX","15.67 ▼2.43%","#22c55e"],
              ["MX Bono 10A","9.13%","#94a3b8"],
              ["US T-Note 10A","4.47% ▼0.60%","#94a3b8"],
            ].map(([l,v,c])=>(
              <div key={l} style={{display:"flex",justifyContent:"space-between",padding:"5px 0",borderBottom:"1px solid #06111f",fontSize:11}}>
                <span style={{color:"#64748b"}}>{l}</span>
                <span style={{fontFamily:"'JetBrains Mono',monospace",color:c,fontWeight:700,fontSize:11}}>{v}</span>
              </div>
            ))}
          </div>

          {/* STORAGE STATUS */}
          <div style={{...C.card,border:"1px solid #22c55e22",background:"#051a0a"}}>
            <div style={{...C.st,color:"#22c55e"}}>💾 Guardado automático</div>
            {[
              ["API Key Finnhub", apiKeySet?"✅ Guardada":"❌ Pendiente"],
              ["Catalizadores",   `✅ ${activeEvents.length} activos`],
              ["Portafolio BMV",  `✅ ${bmvPortfolio.filter(e=>e.precio>0).length} con precio`],
              ["Títulos propios", `✅ ${bmvPortfolio.filter(e=>e.titulos>0).length} posiciones`],
            ].map(([k,v])=>(
              <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"4px 0",borderBottom:"1px solid #06111f",fontSize:11}}>
                <span style={{color:"#64748b"}}>{k}</span>
                <span style={{color:"#22c55e",fontWeight:600,fontSize:11}}>{v}</span>
              </div>
            ))}
            <div style={{marginTop:8,fontSize:10,color:"#334155",lineHeight:1.5}}>
              Todo se guarda en este navegador automáticamente. La próxima vez que abras la URL ya estará todo listo.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
