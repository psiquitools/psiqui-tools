"use client";

import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import {
  Search, ChevronLeft, ChevronRight, ChevronDown, X, Info, AlertTriangle,
  AlertCircle, Copy, BookOpen, Zap, GripVertical, ArrowUp, ArrowDown,
} from "lucide-react";
import {
  SECCIONES, IDX, MSG_ORGANICO, MSG_URGENCIA, MSG_FARMACO,
  type Apartado, type Termino,
} from "./data";

// ─── tipos de estado ──────────────────────────────────────────────────────────

type Modo = "learn" | "fast";
type ApartadoStatus = "none" | "ok" | "f" | "p";

type Alerta = {
  tipo: "u" | "o" | "f" | "r";
  mensaje: string;
  terminos: string[];
  irA?: string;
};

// ─── utilidades ───────────────────────────────────────────────────────────────

const nrm = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ─── lógica de estado ─────────────────────────────────────────────────────────

function calcStatus(s: Apartado, sel: Record<string, Set<string>>, ok: Record<string, boolean>): ApartadoStatus {
  const set = sel[s.id] ?? new Set<string>();
  if (s.must) {
    const reqCompleto = s.groups
      .filter(g => g.req)
      .every(g => g.it.some(i => set.has(i.id)));
    if (reqCompleto) {
      return [...set].some(id => !IDX[`${s.id}/${id}`]?.termino.f.includes("n")) ? "f" : "ok";
    }
    return set.size > 0 ? "p" : "none";
  }
  if (set.size > 0)
    return [...set].some(id => !IDX[`${s.id}/${id}`]?.termino.f.includes("n")) ? "f" : "ok";
  return ok[s.id] ? "ok" : "none";
}

function calcAlertas(sel: Record<string, Set<string>>, ok: Record<string, boolean>): Alerta[] {
  const o: string[] = [], u: string[] = [], f: string[] = [], r: string[] = [];
  SECCIONES.forEach(s => {
    (sel[s.id] ?? new Set<string>()).forEach(id => {
      const ref = IDX[`${s.id}/${id}`];
      if (!ref) return;
      const flags = ref.termino.f;
      if (flags.includes("o")) o.push(ref.termino.t);
      if (flags.includes("u")) u.push(ref.termino.t);
      if (flags.includes("f")) f.push(ref.termino.t);
      if (flags.includes("r")) r.push(ref.termino.t);
    });
  });

  const riesgoS = SECCIONES.find(s => s.id === "riesgo")!;
  const riesgoCompleto = ["ok", "f"].includes(calcStatus(riesgoS, sel, ok));
  const alertas: Alerta[] = [];
  if (u.length) alertas.push({ tipo: "u", mensaje: MSG_URGENCIA, terminos: u });
  if (r.length && !riesgoCompleto)
    alertas.push({ tipo: "r", mensaje: "Estos hallazgos obligan a explorar el riesgo, y aún no está completo.", terminos: r, irA: "riesgo" });
  if (o.length) alertas.push({ tipo: "o", mensaje: MSG_ORGANICO, terminos: o });
  if (f.length) alertas.push({ tipo: "f", mensaje: MSG_FARMACO, terminos: f });
  return alertas;
}

function generarNota(
  sel: Record<string, Set<string>>,
  ok: Record<string, boolean>,
  free: Record<string, string>,
): Array<{ apartado: Apartado; texto: string | null }> {
  return SECCIONES.map(s => {
    const status = calcStatus(s, sel, ok);
    const set = sel[s.id] ?? new Set<string>();
    if (status === "none") return { apartado: s, texto: null };

    const partes: string[] = [];
    s.groups.forEach(g => {
      const items = g.it.filter(i => set.has(i.id));
      if (items.length > 0) {
        const etiq = g.nl !== undefined ? g.nl : g.l;
        const frases = items.map(i => i.n).join(", ");
        partes.push(etiq ? `${etiq}: ${frases}` : frases);
      } else if (ok[s.id] && g.norm) {
        partes.push(g.norm);
      }
    });

    let texto = partes.map(cap).join(". ");
    if (free[s.id]?.trim()) texto += (texto ? ". " : "") + free[s.id].trim();
    if (status === "p") texto += (texto ? ". " : "") + "[pendiente: completar exploración de riesgo]";
    return { apartado: s, texto: texto.replace(/\.\s*\./g, ".") };
  });
}

function notaPlana(lineas: ReturnType<typeof generarNota>): string {
  return lineas.map(l => `${l.apartado.name}. ${l.texto === null ? "[no explorado]" : l.texto.replace(/\.?$/, ".")}`).join("\n");
}

// ─── buscador ─────────────────────────────────────────────────────────────────

type ResultadoBusqueda = { apartado: Apartado; termino: Termino; puntuacion: number };

function buscar(q: string): ResultadoBusqueda[] {
  const toks = nrm(q).split(/\s+/).filter(t => t.length > 2);
  if (!toks.length) return [];
  const out: ResultadoBusqueda[] = [];
  for (const key of Object.keys(IDX)) {
    const { apartado, termino: i } = IDX[key];
    const termNrm = nrm(i.t);
    const haystack = nrm([i.k, i.d, i.e, i.c].join(" "));
    let sc = 0;
    toks.forEach(t => {
      if (termNrm.includes(t)) sc += 5;
      else if (nrm(i.k).includes(t)) sc += 3;
      else if (haystack.includes(t)) sc += 1;
    });
    if (sc > 0) out.push({ apartado, termino: i, puntuacion: sc });
  }
  out.sort((a, b) => b.puntuacion - a.puntuacion);
  const top = out[0]?.puntuacion ?? 0;
  return out.filter(r => r.puntuacion >= Math.max(2, top / 3)).slice(0, 10);
}

// ─── etiquetas de estado ──────────────────────────────────────────────────────

const ETIQ_STATUS: Record<ApartadoStatus, string> = {
  none: "No explorado",
  ok: "Sin alteraciones",
  f: "Con hallazgos",
  p: "Incompleto",
};

// ─── colores de alerta ────────────────────────────────────────────────────────

const ALERTA_STYLES: Record<Alerta["tipo"], { bg: string; border: string; text: string; badge: string }> = {
  u: { bg: "bg-red-50", border: "border-red-300", text: "text-red-800", badge: "bg-red-600 text-white" },
  r: { bg: "bg-red-50", border: "border-red-300", text: "text-red-800", badge: "bg-red-600 text-white" },
  o: { bg: "bg-amber-50", border: "border-amber-300", text: "text-amber-800", badge: "bg-amber-500 text-white" },
  f: { bg: "bg-blue-50", border: "border-blue-300", text: "text-blue-800", badge: "bg-blue-600 text-white" },
};

const ALERTA_TITULO: Record<Alerta["tipo"], string> = {
  u: "Posible urgencia: avisa al adjunto",
  r: "Falta explorar el riesgo",
  o: "Descarta causa orgánica o tóxica",
  f: "Revisa causa farmacológica",
};

// ─── componente: dot de estado ────────────────────────────────────────────────

function StatusDot({ status }: { status: ApartadoStatus }) {
  const cls = {
    none: "border-2 border-slate-300",
    ok: "bg-blue-600 border-2 border-blue-600",
    f: "bg-blue-600 border-2 border-blue-600 ring-2 ring-blue-200",
    p: "bg-gradient-to-r from-orange-500 to-transparent border-2 border-orange-500",
  }[status];
  return <span className={`inline-block w-3 h-3 rounded-full flex-none ${cls}`} />;
}

// ─── componente: alerta ───────────────────────────────────────────────────────

function AlertaBanner({ alerta, onIr }: { alerta: Alerta; onIr?: (id: string) => void }) {
  const [abierta, setAbierta] = useState(false);
  const st = ALERTA_STYLES[alerta.tipo];
  return (
    <div className={`rounded-lg border ${st.bg} ${st.border} overflow-hidden mb-2`}>
      <button
        className={`w-full text-left px-3 py-2 flex items-center gap-2 text-sm font-semibold ${st.text}`}
        onClick={() => setAbierta(x => !x)}
      >
        <AlertCircle className="w-4 h-4 flex-none" />
        {ALERTA_TITULO[alerta.tipo]}
        <ChevronRight className={`w-4 h-4 ml-auto transition-transform flex-none ${abierta ? "rotate-90" : ""}`} />
      </button>
      {abierta && (
        <div className={`px-3 pb-3 text-sm ${st.text}`}>
          <p className="mb-2">{alerta.mensaje}</p>
          <p className="text-xs opacity-70">Por: {alerta.terminos.join(", ")}</p>
          {alerta.irA && onIr && (
            <button
              onClick={() => onIr(alerta.irA!)}
              className="mt-2 text-xs font-semibold underline"
            >
              Ir a Riesgo →
            </button>
          )}
        </div>
      )}
    </div>
  );
}


// ─── componente: grupo de chips ───────────────────────────────────────────────

function GrupoChips({
  apartado,
  grupo,
  sel,
  modo,
  onToggle,
  onExclSelect,
  colapsado,
  onToggleColapsar,
}: {
  apartado: Apartado;
  grupo: Apartado["groups"][0];
  sel: Set<string>;
  modo: Modo;
  onToggle: (id: string) => void;
  onExclSelect: (id: string, grupoIds: string[]) => void;
  colapsado: boolean;
  onToggleColapsar: () => void;
}) {
  const [tooltip, setTooltip] = useState<string | null>(null);

  const seleccionados = grupo.it.filter(i => sel.has(i.id));
  const resumen = seleccionados.map(i => i.t).join(", ");

  const banderaCls = { u: "bg-red-500", o: "bg-amber-500", f: "bg-blue-500" } as const;
  const grupoIds = grupo.it.map(i => i.id);

  const InfoTooltip = ({ item }: { item: Apartado["groups"][0]["it"][0] }) => (
    <span
      className="relative"
      onMouseEnter={() => setTooltip(item.id)}
      onMouseLeave={() => setTooltip(null)}
    >
      <button
        onClick={e => { e.stopPropagation(); setTooltip(t => t === item.id ? null : item.id); }}
        className="p-1 text-slate-400 hover:text-slate-600"
        aria-label={`Qué es ${item.t}`}
      >
        <Info className="w-3.5 h-3.5" />
      </button>
      {tooltip === item.id && (
        <div className="absolute bottom-full left-0 mb-2 w-64 bg-white border border-slate-200 rounded-xl shadow-xl p-3 z-50 text-left pointer-events-none">
          <p className="font-semibold text-slate-800 text-xs mb-1.5">{item.t}</p>
          <p className="text-xs text-slate-600 leading-relaxed">{item.d}</p>
          {item.e && <p className="text-xs text-slate-500 italic mt-2 border-l-2 border-blue-300 pl-2 leading-relaxed">{item.e}</p>}
          {item.c && <p className="text-xs text-slate-400 mt-2 leading-relaxed"><span className="font-semibold text-slate-500">≠</span> {item.c}</p>}
        </div>
      )}
    </span>
  );

  return (
    <div>
      {/* ── cabecera colapsable ── */}
      <button
        onClick={onToggleColapsar}
        className="w-full flex items-center gap-2 px-4 py-3 text-left hover:bg-slate-50 transition-colors"
      >
        <ChevronDown className={`w-4 h-4 text-slate-400 flex-none transition-transform ${colapsado ? "-rotate-90" : ""}`} />
        <span className="text-sm font-semibold text-slate-600">{grupo.l}</span>
        {grupo.req && <span className="text-xs font-semibold text-red-400">oblig.</span>}
        {colapsado && resumen && (
          <span className="ml-auto text-sm text-slate-500 truncate max-w-[200px]">{resumen}</span>
        )}
        {colapsado && !resumen && (
          <span className="ml-auto text-xs text-slate-300">—</span>
        )}
      </button>

      {/* ── contenido ── */}
      {!colapsado && (
        <div className="px-4 pb-4">
          {grupo.excl ? (
            /* Lista de radio */
            <div className="space-y-1">
              {grupo.it.map(item => {
                const on = sel.has(item.id);
                const esNeg = item.f.includes("n");
                const bandera = item.f.includes("u") ? "u" : item.f.includes("o") ? "o" : item.f.includes("f") ? "f" : null;
                const tieneInfo = modo === "learn" && item.d;
                return (
                  <div
                    key={item.id}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors ${
                      on
                        ? esNeg ? "bg-blue-50" : "bg-blue-600"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <button
                      onClick={() => onExclSelect(item.id, grupoIds)}
                      className="flex-1 flex items-center gap-3 text-left min-h-[28px]"
                      aria-pressed={on}
                    >
                      <div className={`w-4 h-4 rounded-full border-2 flex-none flex items-center justify-center transition-colors ${
                        on
                          ? esNeg ? "border-blue-400 bg-blue-400" : "border-white bg-white"
                          : "border-slate-300"
                      }`}>
                        {on && <div className={`w-2 h-2 rounded-full ${esNeg ? "bg-white" : "bg-blue-600"}`} />}
                      </div>
                      <span className={`text-sm ${on ? esNeg ? "text-blue-800 font-medium" : "text-white font-medium" : "text-slate-700"}`}>
                        {item.t}
                      </span>
                      {bandera && <span className={`w-2 h-2 rounded-full flex-none ${banderaCls[bandera]}`} />}
                    </button>
                    {tieneInfo && <InfoTooltip item={item} />}
                  </div>
                );
              })}
            </div>
          ) : (
            /* Chips multi-selección */
            <div className="flex flex-wrap gap-2">
              {grupo.it.map(item => {
                const on = sel.has(item.id);
                const esNeg = item.f.includes("n");
                const bandera = item.f.includes("u") ? "u" : item.f.includes("o") ? "o" : item.f.includes("f") ? "f" : null;
                const tieneInfo = modo === "learn" && item.d;
                return (
                  <span
                    key={item.id}
                    className={`inline-flex items-center rounded-full border overflow-visible text-sm transition-colors ${
                      on && !esNeg
                        ? "bg-blue-600 border-blue-600 text-white"
                        : on && esNeg
                        ? "bg-blue-50 border-blue-400 text-slate-700"
                        : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    <button
                      onClick={() => onToggle(item.id)}
                      className="px-3 py-2 min-h-[36px] text-left flex items-center gap-1.5"
                      aria-pressed={on}
                    >
                      {item.t}
                      {bandera && <span className={`w-2 h-2 rounded-full flex-none ${banderaCls[bandera]}`} />}
                    </button>
                    {tieneInfo && (
                      <span
                        className="relative"
                        onMouseEnter={() => setTooltip(item.id)}
                        onMouseLeave={() => setTooltip(null)}
                      >
                        <button
                          onClick={() => setTooltip(t => t === item.id ? null : item.id)}
                          className={`px-2 py-2 min-h-[36px] border-l rounded-r-full ${
                            on && !esNeg ? "border-blue-500 text-blue-200 hover:text-white" : "border-slate-200 text-slate-400 hover:text-slate-600"
                          }`}
                          aria-label={`Qué es ${item.t}`}
                        >
                          <Info className="w-3.5 h-3.5" />
                        </button>
                        {tooltip === item.id && (
                          <div className="absolute bottom-full right-0 mb-2 w-64 bg-white border border-slate-200 rounded-xl shadow-xl p-3 z-50 text-left pointer-events-none">
                            <p className="font-semibold text-slate-800 text-xs mb-1.5">{item.t}</p>
                            <p className="text-xs text-slate-600 leading-relaxed">{item.d}</p>
                            {item.e && <p className="text-xs text-slate-500 italic mt-2 border-l-2 border-blue-300 pl-2 leading-relaxed">{item.e}</p>}
                            {item.c && <p className="text-xs text-slate-400 mt-2 leading-relaxed"><span className="font-semibold text-slate-500">≠</span> {item.c}</p>}
                          </div>
                        )}
                      </span>
                    )}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── componente: panel de nota ────────────────────────────────────────────────

function PanelNota({
  lineas,
  alertas,
  onIr,
  onCerrar,
}: {
  lineas: ReturnType<typeof generarNota>;
  alertas: Alerta[];
  onIr: (id: string) => void;
  onCerrar?: () => void;
}) {
  const [copiado, setCopiado] = useState(false);
  const [resetArmed, setResetArmed] = useState(false);

  const copiarNota = async () => {
    const riesgo = SECCIONES.find(s => s.id === "riesgo")!;
    const linea = lineas.find(l => l.apartado.id === "riesgo");
    const riesgoPendiente = linea?.texto?.includes("[pendiente") || linea?.texto === null;
    if (riesgoPendiente && !copiado) {
      setCopiado(true);
      setTimeout(() => setCopiado(false), 4000);
      return;
    }
    const texto = notaPlana(lineas);
    try {
      await navigator.clipboard.writeText(texto);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = texto;
      document.body.append(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  return (
    <div className="flex flex-col gap-3 h-full overflow-y-auto p-4">
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-bold text-slate-800 flex-1">Nota</h2>
        {onCerrar && (
          <button onClick={onCerrar} className="p-1 text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {alertas.length > 0 && (
        <div>
          {alertas.map((a, i) => (
            <AlertaBanner key={i} alerta={a} onIr={onIr} />
          ))}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-lg p-3 text-sm leading-relaxed text-slate-700 space-y-2">
        {lineas.map(l => (
          <p key={l.apartado.id}>
            <strong>{l.apartado.name}.</strong>{" "}
            {l.texto === null ? (
              <span className="text-slate-400 italic">no explorado</span>
            ) : (
              l.texto.split(/(\[pendiente[^\]]*\])/g).map((seg, i) =>
                seg.startsWith("[pendiente") ? (
                  <span key={i} className="text-orange-600 font-semibold">{seg}</span>
                ) : (
                  <span key={i}>{seg}</span>
                )
              )
            )}
          </p>
        ))}
      </div>

      <div className="flex gap-2">
        <button
          onClick={copiarNota}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg font-semibold text-sm transition-colors ${
            copiado ? "bg-orange-100 text-orange-700 border border-orange-300" : "bg-slate-800 text-white hover:bg-slate-700"
          }`}
        >
          {copiado ? (
            <><AlertTriangle className="w-4 h-4" /> Falta riesgo. ¿Copiar igualmente?</>
          ) : (
            <><Copy className="w-4 h-4" /> Copiar nota</>
          )}
        </button>
      </div>

      <p className="text-xs text-slate-400 leading-relaxed">
        Todo ocurre en tu navegador: no se envía ni se guarda nada, y al recargar la página se borra. No escribas nombres ni datos que identifiquen al paciente.
      </p>
    </div>
  );
}

// ─── componente: buscador ─────────────────────────────────────────────────────

function OverlayBusqueda({
  sel,
  onToggle,
  onIrA,
  onCerrar,
}: {
  sel: Record<string, Set<string>>;
  onToggle: (sid: string, iid: string) => void;
  onIrA: (sid: string, iid: string) => void;
  onCerrar: () => void;
}) {
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const resultados = useMemo(() => buscar(q), [q]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center px-4 pt-16"
      onClick={e => { if (e.target === e.currentTarget) onCerrar(); }}
    >
      <div className="bg-white rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden max-h-[80vh] flex flex-col">
        <div className="p-4 border-b border-slate-100">
          <label className="block text-lg font-bold text-slate-800 mb-1">¿Cómo describo esto?</label>
          <p className="text-sm text-slate-500 mb-3">
            Escribe con tus palabras lo que ves u oyes y te propongo el término técnico.
          </p>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              ref={inputRef}
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Ej: «salta de un tema a otro», «se queda en blanco», «oye voces»…"
              className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <div className="overflow-y-auto">
          {!q && (
            <p className="p-4 text-sm text-slate-400">
              Prueba con «salta de un tema a otro», «se queda en blanco», «repite lo mismo», «no contesta lo que pregunto»…
            </p>
          )}
          {q && resultados.length === 0 && (
            <p className="p-4 text-sm text-slate-400">
              No encuentro un término para eso. Descríbelo de otra forma o escríbelo en «Comentarios».
            </p>
          )}
          {resultados.map(({ apartado, termino }) => {
            const on = (sel[apartado.id] ?? new Set<string>()).has(termino.id);
            return (
              <div key={`${apartado.id}/${termino.id}`} className="px-4 py-3 border-b border-slate-50 hover:bg-slate-50">
                <p className="font-bold text-slate-800">{termino.t}</p>
                <p className="text-xs text-slate-400 mb-1">{apartado.name}</p>
                {termino.d && <p className="text-sm text-slate-600 mb-2">{termino.d}</p>}
                <div className="flex gap-2">
                  <button
                    onClick={() => onToggle(apartado.id, termino.id)}
                    className={`text-sm font-semibold px-3 py-1.5 rounded-lg border transition-colors ${
                      on
                        ? "bg-blue-50 text-blue-700 border-blue-300"
                        : "bg-slate-800 text-white border-slate-800 hover:bg-slate-700"
                    }`}
                  >
                    {on ? "En la nota ✓" : "Añadir a la nota"}
                  </button>
                  <button
                    onClick={() => { onIrA(apartado.id, termino.id); onCerrar(); }}
                    className="text-sm text-slate-600 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50"
                  >
                    Ver en su apartado
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── página principal ─────────────────────────────────────────────────────────

export default function ExamenMentalV2() {
  const [cur, setCur] = useState<string>(SECCIONES[0].id);
  const [modo, setModo] = useState<Modo>(() => {
    try {
      const m = localStorage.getItem("em-mode");
      return m === "fast" || m === "learn" ? m : "learn";
    } catch { return "learn"; }
  });
  const [sel, setSel] = useState<Record<string, Set<string>>>({});
  const [ok, setOk] = useState<Record<string, boolean>>({});
  const [free, setFree] = useState<Record<string, string>>({});
  const [notaAbierta, setNotaAbierta] = useState(false);
  const [buscadorAbierto, setBuscadorAbierto] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [orden, setOrden] = useState<string[]>(() => {
    const allIds = SECCIONES.map(s => s.id);
    try {
      const saved = JSON.parse(localStorage.getItem("em-order") || "null");
      if (Array.isArray(saved)) {
        const filtered = saved.filter((id: string) => allIds.includes(id));
        const missing = allIds.filter(id => !filtered.includes(id));
        return [...filtered, ...missing];
      }
    } catch {}
    return allIds;
  });
  const [reordenarAbierto, setReordenarAbierto] = useState(false);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const dragRef = useRef<string | null>(null);

  const seccionesOrdenadas = useMemo(
    () => orden.map(id => SECCIONES.find(s => s.id === id)!).filter(Boolean),
    [orden]
  );

  const seccionActual = seccionesOrdenadas.find(s => s.id === cur) ?? seccionesOrdenadas[0];
  const idxActual = seccionesOrdenadas.findIndex(s => s.id === cur);

  useEffect(() => {
    try { localStorage.setItem("em-order", JSON.stringify(orden)); } catch {}
  }, [orden]);

  const moverSeccion = (id: string, dir: -1 | 1) => {
    setOrden(prev => {
      const arr = [...prev];
      const i = arr.indexOf(id);
      const j = i + dir;
      if (j < 0 || j >= arr.length) return prev;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      return arr;
    });
  };

  const reordenarDrop = (fromId: string, toId: string) => {
    setOrden(prev => {
      const arr = [...prev];
      const from = arr.indexOf(fromId);
      const to = arr.indexOf(toId);
      if (from === -1 || to === -1 || from === to) return prev;
      arr.splice(from, 1);
      arr.splice(to, 0, fromId);
      return arr;
    });
  };

  // hash navigation
  useEffect(() => {
    const hash = location.hash.slice(1);
    if (hash && SECCIONES.some(s => s.id === hash)) setCur(hash);

    const onHash = () => {
      const h = location.hash.slice(1);
      if (h && SECCIONES.some(s => s.id === h)) setCur(h);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = /INPUT|TEXTAREA/.test((document.activeElement as Element)?.tagName ?? "");
      if (e.key === "Escape") { setBuscadorAbierto(false); setNotaAbierta(false); return; }
      if (typing || buscadorAbierto) return;
      if (e.key === "/") { e.preventDefault(); setBuscadorAbierto(true); }
      if (e.key === "ArrowRight" && idxActual < seccionesOrdenadas.length - 1) irA(seccionesOrdenadas[idxActual + 1].id);
      if (e.key === "ArrowLeft" && idxActual > 0) irA(seccionesOrdenadas[idxActual - 1].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [idxActual, buscadorAbierto]);

  const irA = useCallback((id: string) => {
    setCur(id);
    history.replaceState(null, "", `#${id}`);
    setNotaAbierta(false);
  }, []);

  const setModoGuardado = (m: Modo) => {
    setModo(m);
    try { localStorage.setItem("em-mode", m); } catch {}
  };

  const [colapsados, setColapsados] = useState<Set<string>>(new Set());

  const toggleColapsado = useCallback((sid: string, gid: string) => {
    const key = `${sid}/${gid}`;
    setColapsados(prev => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  }, []);

  const toggleTerm = useCallback((sid: string, iid: string) => {
    setSel(prev => {
      const set = new Set(prev[sid] ?? []);
      set.has(iid) ? set.delete(iid) : set.add(iid);
      return { ...prev, [sid]: set };
    });
  }, []);

  const exclSelectTerm = useCallback((sid: string, iid: string, grupoIds: string[]) => {
    setSel(prev => {
      const set = new Set(prev[sid] ?? []);
      grupoIds.forEach(id => set.delete(id));
      set.has(iid) ? set.delete(iid) : set.add(iid);
      return { ...prev, [sid]: set };
    });
  }, []);

  const marcarOk = (sid: string) => {
    setOk(prev => ({ ...prev, [sid]: !prev[sid] }));
  };

  const alertas = useMemo(() => calcAlertas(sel, ok), [sel, ok]);
  const lineas = useMemo(() => generarNota(sel, ok, free), [sel, ok, free]);
  const countAlertas = alertas.length;

  const statusActual = calcStatus(seccionActual, sel, ok);
  const hayHallazgos = [...(sel[cur] ?? [])].some(id => !IDX[`${cur}/${id}`]?.termino.f.includes("n"));

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* ─── aviso privacidad ─── */}
      <div className="bg-blue-50 border-b border-blue-200 px-4 py-2 text-xs text-blue-700 text-center">
        Esta herramienta funciona íntegramente en tu navegador. No guarda ni transmite ningún dato clínico. No introduzcas datos que identifiquen al paciente.
      </div>

      {/* ─── header ─── */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3 flex items-center gap-3 flex-wrap">
        <h1 className="font-bold text-slate-800 text-lg mr-auto">
          Examen mental
          <span className="ml-2 text-xs font-normal text-slate-400">(beta v2)</span>
        </h1>

        {/* buscador */}
        <button
          onClick={() => setBuscadorAbierto(true)}
          className="flex items-center gap-2 border border-slate-200 rounded-full px-3 py-2 text-sm text-slate-500 hover:bg-slate-50 min-h-[38px]"
        >
          <Search className="w-4 h-4" />
          <span className="hidden sm:inline">¿Cómo describo esto?</span>
          <span className="hidden sm:inline text-slate-300 text-xs ml-1">/</span>
        </button>

        {/* modo */}
        <div className="flex bg-slate-100 rounded-full p-0.5 border border-slate-200">
          <button
            onClick={() => setModoGuardado("learn")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              modo === "learn" ? "bg-slate-800 text-white" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Aprendizaje
          </button>
          <button
            onClick={() => setModoGuardado("fast")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              modo === "fast" ? "bg-slate-800 text-white" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            Rápido
          </button>
        </div>
      </header>

      {/* ─── píldoras móvil ─── */}
      <div className="lg:hidden bg-white border-b border-slate-100">
        <div className="overflow-x-auto flex gap-2 px-4 py-2 items-center">
          {seccionesOrdenadas.map(s => {
            const st = calcStatus(s, sel, ok);
            return (
              <button
                key={s.id}
                onClick={() => irA(s.id)}
                className={`flex-none flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border transition-colors min-h-[34px] ${
                  s.id === cur
                    ? "bg-slate-800 text-white border-slate-800"
                    : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                }`}
              >
                <StatusDot status={st} />
                {s.name}
              </button>
            );
          })}
          <button
            onClick={() => setReordenarAbierto(true)}
            className="flex-none flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs border border-dashed border-slate-300 text-slate-400 hover:border-slate-400 hover:text-slate-600 min-h-[34px] ml-1"
            title="Reordenar apartados"
          >
            <GripVertical className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ─── layout principal ─── */}
      <div className="max-w-[1400px] mx-auto lg:grid lg:grid-cols-[240px_minmax(0,1fr)_340px] lg:min-h-[calc(100vh-120px)]">

        {/* ─── sidebar ─── */}
        <nav className="hidden lg:block border-r border-slate-200 bg-white sticky top-[105px] self-start overflow-y-auto max-h-[calc(100vh-105px)]">
          <div className="p-3">
            {/* progreso */}
            <div className="px-2 py-3 text-xs text-slate-400">
              {SECCIONES.filter(s => ["ok", "f"].includes(calcStatus(s, sel, ok))).length} de {SECCIONES.length} explorados
              <div className="mt-1.5 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full transition-all"
                  style={{ width: `${(SECCIONES.filter(s => ["ok", "f"].includes(calcStatus(s, sel, ok))).length / SECCIONES.length) * 100}%` }}
                />
              </div>
            </div>
            {seccionesOrdenadas.map(s => {
              const st = calcStatus(s, sel, ok);
              return (
                <div
                  key={s.id}
                  draggable
                  onDragStart={e => {
                    dragRef.current = s.id;
                    e.dataTransfer.effectAllowed = "move";
                  }}
                  onDragOver={e => {
                    e.preventDefault();
                    if (dragRef.current && dragRef.current !== s.id) setDragOverId(s.id);
                  }}
                  onDrop={e => {
                    e.preventDefault();
                    if (dragRef.current && dragRef.current !== s.id) reordenarDrop(dragRef.current, s.id);
                    dragRef.current = null;
                    setDragOverId(null);
                  }}
                  onDragEnd={() => { dragRef.current = null; setDragOverId(null); }}
                  className={`group flex items-center rounded-lg transition-colors min-h-[42px] select-none ${
                    dragOverId === s.id ? "ring-2 ring-blue-400 bg-blue-50" : ""
                  }`}
                >
                  <span className="pl-1 pr-0.5 text-slate-300 group-hover:text-slate-400 cursor-grab flex-none">
                    <GripVertical className="w-3.5 h-3.5" />
                  </span>
                  <button
                    onClick={() => irA(s.id)}
                    className={`flex-1 flex items-center gap-2 px-2 py-2.5 rounded-lg text-left text-sm transition-colors ${
                      s.id === cur
                        ? "bg-slate-800 text-white font-semibold"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <StatusDot status={st} />
                    <span className="flex-1">{s.name}</span>
                    {s.must && <span className={`text-xs ${s.id === cur ? "text-slate-300" : "text-red-400"}`}>oblig.</span>}
                  </button>
                </div>
              );
            })}
          </div>
        </nav>

        {/* ─── sección actual ─── */}
        <main className="p-4 lg:p-6 pb-32 lg:pb-8">
          {/* cabecera */}
          <div className="flex items-start gap-3 mb-4 flex-wrap">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-slate-800">
                {seccionActual.name}
              </h2>
              <p className="text-sm text-slate-400 mt-0.5">{ETIQ_STATUS[statusActual]}</p>
            </div>
          </div>

          {/* intro en modo aprendizaje */}
          {modo === "learn" && seccionActual.intro && (
            <p className="text-sm text-slate-500 mb-4 max-w-prose">{seccionActual.intro}</p>
          )}

          {/* alertas de esta sección */}
          {alertas.length > 0 && (
            <div className="mb-4">
              {alertas.map((a, i) => (
                <AlertaBanner key={i} alerta={a} onIr={id => { irA(id); }} />
              ))}
            </div>
          )}

          {/* grupos */}
          <div className="bg-white rounded-xl border border-slate-200 px-1 py-0 mb-4 divide-y divide-slate-100">
            {seccionActual.groups.map(g => (
              <GrupoChips
                key={g.id}
                apartado={seccionActual}
                grupo={g}
                sel={sel[cur] ?? new Set()}
                modo={modo}
                onToggle={iid => toggleTerm(cur, iid)}
                onExclSelect={(iid, ids) => exclSelectTerm(cur, iid, ids)}
                colapsado={colapsados.has(`${cur}/${g.id}`)}
                onToggleColapsar={() => toggleColapsado(cur, g.id)}
              />
            ))}
          </div>

          {/* botón explorado */}
          {!seccionActual.must && (
            <button
              onClick={() => marcarOk(cur)}
              className={`mb-4 px-4 py-2.5 rounded-lg border text-sm font-medium transition-colors ${
                ok[cur]
                  ? "bg-blue-50 border-blue-300 text-blue-700"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {hayHallazgos ? "Resto sin alteraciones" : "Explorado: sin alteraciones"}
              {ok[cur] && " ✓"}
            </button>
          )}

          {/* preguntas y tips (modo aprendizaje) */}
          {modo === "learn" && (seccionActual.qs || seccionActual.tips) && (
            <details className="mb-4 border border-slate-200 rounded-xl bg-white overflow-hidden">
              <summary className="px-4 py-3 font-semibold text-sm text-slate-700 cursor-pointer list-none flex items-center gap-2">
                <ChevronRight className="w-4 h-4 transition-transform [details[open]_&]:rotate-90" />
                Preguntas para explorarlo
              </summary>
              <div className="px-4 pb-4">
                {seccionActual.qs && (
                  <ul className="text-sm text-slate-600 space-y-1.5 list-disc pl-4">
                    {seccionActual.qs.map((q, i) => <li key={i}>{q}</li>)}
                  </ul>
                )}
                {seccionActual.tips && (
                  <>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mt-3 mb-1.5">Que no se te pase</p>
                    <ul className="text-sm text-slate-500 space-y-1.5 list-disc pl-4">
                      {seccionActual.tips.map((t, i) => <li key={i}>{t}</li>)}
                    </ul>
                  </>
                )}
              </div>
            </details>
          )}

          {/* texto libre */}
          <div className="mb-4">
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Comentarios
            </label>
            <textarea
              className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows={3}
              placeholder="Lo que no cabe en los botones. Usa comillas para frases literales del paciente."
              value={free[cur] ?? ""}
              onChange={e => setFree(prev => ({ ...prev, [cur]: e.target.value }))}
            />
          </div>

          {/* navegación */}
          <div className="flex justify-between gap-3">
            <button
              disabled={idxActual === 0}
              onClick={() => irA(seccionesOrdenadas[idxActual - 1].id)}
              className="flex items-center gap-1 px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" /> Anterior
            </button>
            {idxActual < seccionesOrdenadas.length - 1 ? (
              <button
                onClick={() => irA(seccionesOrdenadas[idxActual + 1].id)}
                className="flex items-center gap-1 px-4 py-2 rounded-lg bg-slate-800 text-white text-sm font-medium hover:bg-slate-700"
              >
                Siguiente: {seccionesOrdenadas[idxActual + 1].name} <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => setNotaAbierta(true)}
                className="flex items-center gap-1 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
              >
                <Copy className="w-4 h-4" /> Ver nota final
              </button>
            )}
          </div>
        </main>

        {/* ─── panel de nota (desktop) ─── */}
        <aside className="hidden lg:flex flex-col border-l border-slate-200 bg-white sticky top-[105px] self-start max-h-[calc(100vh-105px)]">
          <PanelNota lineas={lineas} alertas={alertas} onIr={irA} />
        </aside>
      </div>

      {/* ─── barra inferior móvil ─── */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-20 bg-white border-t border-slate-200 px-4 py-2.5 flex gap-2 pb-safe">
        <button
          disabled={idxActual === 0}
          onClick={() => irA(seccionesOrdenadas[idxActual - 1].id)}
          className="flex-1 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 disabled:opacity-40"
        >
          ‹ Anterior
        </button>
        <button
          onClick={() => setNotaAbierta(true)}
          className="flex-1 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 relative"
        >
          Nota
          {countAlertas > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
              {countAlertas}
            </span>
          )}
        </button>
        {idxActual < seccionesOrdenadas.length - 1 ? (
          <button
            onClick={() => irA(seccionesOrdenadas[idxActual + 1].id)}
            className="flex-[1.4] py-2.5 rounded-lg bg-slate-800 text-white text-sm font-medium"
          >
            Siguiente ›
          </button>
        ) : (
          <button
            onClick={() => setNotaAbierta(true)}
            className="flex-[1.4] py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium"
          >
            Ver nota
          </button>
        )}
      </div>

      {/* ─── panel nota móvil/tablet (drawer) ─── */}
      {notaAbierta && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/40"
          onClick={() => setNotaAbierta(false)}
        >
          <div
            className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <PanelNota
              lineas={lineas}
              alertas={alertas}
              onIr={id => { irA(id); setNotaAbierta(false); }}
              onCerrar={() => setNotaAbierta(false)}
            />
          </div>
        </div>
      )}

      {/* ─── modal reordenar (móvil) ─── */}
      {reordenarAbierto && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/40"
          onClick={() => setReordenarAbierto(false)}
        >
          <div
            className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl max-h-[80vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 pt-4 pb-2 border-b border-slate-100">
              <span className="font-semibold text-slate-800">Ordenar secciones</span>
              <button onClick={() => setReordenarAbierto(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <ul className="px-3 py-2 space-y-1">
              {seccionesOrdenadas.map((s, idx) => (
                <li key={s.id} className="flex items-center gap-2 px-2 py-2.5 rounded-lg bg-slate-50">
                  <span className="flex-1 text-sm text-slate-700">{s.name}</span>
                  <button
                    disabled={idx === 0}
                    onClick={() => moverSeccion(s.id, -1)}
                    className="p-1.5 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200 disabled:opacity-20"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    disabled={idx === seccionesOrdenadas.length - 1}
                    onClick={() => moverSeccion(s.id, 1)}
                    className="p-1.5 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200 disabled:opacity-20"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="px-4 pb-6 pt-2">
              <button
                onClick={() => setReordenarAbierto(false)}
                className="w-full py-3 rounded-xl bg-slate-800 text-white text-sm font-semibold"
              >
                Listo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── overlay buscador ─── */}
      {buscadorAbierto && (
        <OverlayBusqueda
          sel={sel}
          onToggle={(sid, iid) => toggleTerm(sid, iid)}
          onIrA={(sid) => { irA(sid); }}
          onCerrar={() => setBuscadorAbierto(false)}
        />
      )}
    </div>
  );
}
