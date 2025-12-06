"use client";

import { useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles, ArrowDownCircle, Bot, Send } from 'lucide-react';
import classNames from 'classnames';
import Sidebar from '@/components/Sidebar';
import Piano from '@/components/Piano';
import RhythmChart from '@/components/RhythmChart';
import ScaleChart from '@/components/ScaleChart';
import {
  buildPianoNotes,
  notes,
  chordFormulas,
  chordTypes,
  chordSuffix,
  scalePatterns,
  intervalNames,
  intervalTable,
  i18nData,
  type Lang,
  type ChordType,
  type ScaleType
} from '@/lib/music';

const apiKey = typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_GEMINI_KEY : undefined;

export default function Page() {
  const [lang, setLang] = useState<Lang>('zh');
  const labels = i18nData[lang];

  const pianoNotes = useMemo(() => buildPianoNotes(2, 5), []);
  const [activeKeys, setActiveKeys] = useState<number[]>([]);
  const [displayInfo, setDisplayInfo] = useState<string>(labels.selection_placeholder);

  const mainRef = useRef<HTMLDivElement | null>(null);
  const sectionRefs = {
    basics: useRef<HTMLElement | null>(null),
    intervals: useRef<HTMLElement | null>(null),
    scales: useRef<HTMLElement | null>(null),
    chords: useRef<HTMLElement | null>(null),
    rhythm: useRef<HTMLElement | null>(null)
  } as const;

  // Interval state
  const [intervalRoot, setIntervalRoot] = useState<number>(0);
  const [intervalTop, setIntervalTop] = useState<number>(7);
  const [intervalResult, setIntervalResult] = useState<{ name: string; semi: number } | null>(null);

  // Scale state
  const [scaleRoot, setScaleRoot] = useState<string>('C');
  const [scaleType, setScaleType] = useState<ScaleType>('major');

  // Chord state
  const [chordRoot, setChordRoot] = useState<string>('C');
  const [chordType, setChordType] = useState<ChordType>('major');
  const [inversion, setInversion] = useState<number>(0);

  // Metronome state
  const [bpm, setBpm] = useState<number>(60);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const intervalId = useRef<ReturnType<typeof setInterval> | null>(null);

  // AI state (lightweight)
  const [aiOpen, setAiOpen] = useState<boolean>(false);
  const [aiMessages, setAiMessages] = useState<{ from: 'bot' | 'user'; text: string }[]>([
    { from: 'bot', text: labels.msg_ai_intro }
  ]);
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  // Update display text when language switches
  useEffect(() => {
    setDisplayInfo(labels.selection_placeholder);
    setAiMessages([{ from: 'bot', text: labels.msg_ai_intro }]);
  }, [labels.selection_placeholder, labels.msg_ai_intro]);

  // Metronome side-effect
  useEffect(() => {
    if (!isPlaying) return undefined;
    const ms = 60000 / bpm;
    const tick = () => {
      const indicator = document.getElementById('beat-light');
      indicator?.classList.add('active');
      setTimeout(() => indicator?.classList.remove('active'), 120);
    };
    tick();
    intervalId.current = setInterval(tick, ms);
    return () => {
      if (intervalId.current) clearInterval(intervalId.current);
    };
  }, [bpm, isPlaying]);

  const scrollTo = (id: keyof typeof sectionRefs) => {
    sectionRefs[id].current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const highlight = (indexes: number[]) => {
    setActiveKeys(indexes);
  };

  const playNote = (noteIndex: number, label?: string) => {
    highlight([noteIndex]);
    setDisplayInfo(label ?? labels.selection_placeholder);
  };

  const resetPiano = () => {
    highlight([]);
    setDisplayInfo(labels.selection_placeholder);
  };

  const handleIntervalCalc = () => {
    let dist = intervalTop - intervalRoot;
    if (dist < 0) dist += 12;
    const name = intervalNames[lang][dist];
    setIntervalResult({ name, semi: dist });

    const rootIndex = pianoNotes.findIndex((n) => n.octave === 3 && notes.indexOf(n.note) === intervalRoot);
    highlight([rootIndex, rootIndex + dist]);
  };

  const handleScaleShow = () => {
    const pattern = scalePatterns[scaleType];
    const startIdx = pianoNotes.findIndex((n) => n.octave === 3 && n.note === scaleRoot);
    const indices = pattern.map((i) => startIdx + i);
    highlight(indices);
  };

  const chordVisuals = useMemo(() => {
    const rootIdx = notes.indexOf(chordRoot as (typeof notes)[number]);
    const formula = chordFormulas[chordType];
    let intervals = [...formula.intervals];
    if (inversion === 1) intervals = [intervals[1], intervals[2] ?? 12, intervals[0] + 12].sort((a, b) => a - b);
    if (inversion === 2 && intervals.length >= 3)
      intervals = [intervals[2], intervals[0] + 12, intervals[1] + 12].sort((a, b) => a - b);

    const startIdx = pianoNotes.findIndex((n) => n.octave === 3 && n.note === chordRoot);
    const indices = intervals.map((i) => startIdx + i);
    const displayNotes = intervals.map((i) => notes[(rootIdx + i) % 12]);
    const desc = lang === 'zh' ? formula.desc_zh : formula.desc_en;
    const invText = inversion === 0 ? '' : lang === 'zh' ? ` (${inversion}转位)` : ` (Inv ${inversion})`;
    return { indices, displayNotes, desc: `${desc}${invText}` };
  }, [chordRoot, chordType, inversion, pianoNotes, lang]);

  useEffect(() => {
    highlight(chordVisuals.indices);
  }, [chordVisuals.indices]);

  const toggleMetronome = () => setIsPlaying((v) => !v);

  const callGemini = async (prompt: string) => {
    if (!apiKey) return `${lang === 'zh' ? '请先配置 NEXT_PUBLIC_GEMINI_KEY' : 'Please set NEXT_PUBLIC_GEMINI_KEY'}.`;
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        }
      );
      const data = await res.json();
      return data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No response';
    } catch (err) {
      console.error(err);
      return 'Error calling API';
    }
  };

  const sendAi = async () => {
    const msg = aiInput.trim();
    if (!msg) return;
    setAiMessages((prev) => [...prev, { from: 'user', text: msg }]);
    setAiInput('');
    setAiLoading(true);
    const prompt = `${labels.ai_prompt_prefix}${msg}`;
    const reply = await callGemini(prompt);
    setAiMessages((prev) => [...prev, { from: 'bot', text: reply }]);
    setAiLoading(false);
  };

  return (
    <div className="bg-slate-50 text-slate-800 h-screen flex flex-col overflow-hidden">
      <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
        <Sidebar lang={lang} onLangToggle={() => setLang((v) => (v === 'zh' ? 'en' : 'zh'))} labels={labels} onNavigate={scrollTo} />

        <main ref={mainRef} className="flex-grow overflow-y-auto overflow-x-hidden bg-slate-50 w-full pb-48">
          <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
            <section ref={sectionRefs.basics} id="basics" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-2 h-full bg-blue-500" />
              <div className="mb-4">
                <h2 className="text-2xl font-bold text-slate-900 mb-2 flex items-center gap-2">
                  <span>{labels.title_basics}</span>
                </h2>
                <p className="text-slate-600 text-sm mb-4">{labels.desc_basics}</p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-center gap-3 text-blue-700 text-sm">
                  <ArrowDownCircle className="w-5 h-5" />
                  <span>{labels.piano_instruction}</span>
                </div>
              </div>
              <div className="w-full overflow-x-auto pb-4 mb-4">
                <Piano
                  notes={pianoNotes}
                  active={activeKeys}
                  onPress={(note) => playNote(note.index, note.note)}
                  className="h-32 mx-auto"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <h3 className="font-bold text-slate-800 mb-2 text-sm">{labels.card_notes}</h3>
                  <div className="grid grid-cols-6 gap-2">
                    {notes.map((n) => (
                      <button
                        key={n}
                        onClick={() => {
                          const targets = pianoNotes.filter((pn) => pn.note === n);
                          highlight(targets.map((t) => t.index));
                          setDisplayInfo(`${n} (All Octaves)`);
                        }}
                        className="bg-white border border-slate-200 rounded py-2 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 transition-colors font-mono text-sm font-medium"
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-slate-400 mt-2">1 2 3 4 5 6 7</p>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <h3 className="font-bold text-slate-800 mb-2 text-sm">{labels.card_steps}</h3>
                  <ul className="text-xs space-y-1 text-slate-700">
                    <li>
                      <span className="font-bold">{labels.semitone}</span> {labels.semitone_desc}
                    </li>
                    <li>
                      <span className="font-bold">{labels.wholetone}</span> {labels.wholetone_desc}
                    </li>
                  </ul>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-slate-800 mb-1 text-sm">{labels.card_selection}</h3>
                    <div className="text-xs text-gray-500 font-mono" dangerouslySetInnerHTML={{ __html: displayInfo }} />
                  </div>
                  <button onClick={resetPiano} className="self-end text-xs bg-white border border-slate-300 px-3 py-1 rounded hover:bg-slate-100">
                    {labels.btn_reset}
                  </button>
                </div>
              </div>
            </section>

            <section ref={sectionRefs.intervals} id="intervals" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <span className="text-amber-500">📏</span>
                    <span>{labels.title_intervals}</span>
                  </h2>
                  <button className="flex items-center gap-1 bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-xs font-bold border border-amber-200">
                    <Sparkles className="w-3 h-3" /> {labels.btn_quiz}
                  </button>
                </div>
                <div className="flex gap-2 items-end mb-4 bg-slate-50 p-3 rounded-xl">
                  <div className="flex-1">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{labels.label_root}</label>
                    <select
                      value={intervalRoot}
                      onChange={(e) => setIntervalRoot(Number(e.target.value))}
                      className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-sm focus:ring-1 focus:ring-amber-500 outline-none"
                    >
                      {notes.map((n, i) => (
                        <option key={n} value={i}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{labels.label_top}</label>
                    <select
                      value={intervalTop}
                      onChange={(e) => setIntervalTop(Number(e.target.value))}
                      className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-sm focus:ring-1 focus:ring-amber-500 outline-none"
                    >
                      {notes.map((n, i) => (
                        <option key={n} value={i}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    onClick={handleIntervalCalc}
                    className="bg-amber-500 hover:bg-amber-600 text-white px-3 py-1 rounded text-sm font-medium transition"
                  >
                    {labels.btn_calc}
                  </button>
                </div>
                {intervalResult && (
                  <div className="mb-4">
                    <div className="flex items-center gap-3">
                      <div className="text-3xl font-bold text-slate-800">{intervalResult.name}</div>
                      <div className="text-xs px-2 py-1 bg-amber-100 text-amber-800 rounded-full">
                        {intervalResult.semi} {labels.unit_semitones}
                      </div>
                    </div>
                  </div>
                )}
                <div className="mt-auto" />
              </div>
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 overflow-hidden">
                <h3 className="font-bold text-slate-800 mb-4 text-sm">{labels.title_interval_ref}</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-500">
                      <tr>
                        <th className="p-2">{labels.th_degree}</th>
                        <th className="p-2">{labels.th_name}</th>
                        <th className="p-2 text-right">{labels.th_semitones}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {intervalTable[lang].map((row) => (
                        <tr key={row.deg}>
                          <td className="p-2 font-mono text-xs">{row.deg}</td>
                          <td className="p-2">{row.name}</td>
                          <td className="p-2 text-right text-slate-400 font-mono">{row.semi}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            <section ref={sectionRefs.scales} id="scales" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <span className="text-emerald-500">🎼</span> <span>{labels.title_scales}</span>
                </h2>
                <div className="flex gap-2 mt-2 md:mt-0 items-center flex-wrap">
                  <button className="mr-2 flex items-center gap-1 bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold border border-emerald-200">
                    <Sparkles className="w-3 h-3" /> {labels.btn_quiz}
                  </button>
                  <select
                    value={scaleRoot}
                    onChange={(e) => setScaleRoot(e.target.value)}
                    className="bg-slate-50 border border-slate-300 rounded px-2 py-1 text-sm outline-none"
                  >
                    {notes.map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                  <select
                    value={scaleType}
                    onChange={(e) => setScaleType(e.target.value as ScaleType)}
                    className="bg-slate-50 border border-slate-300 rounded px-2 py-1 text-sm outline-none"
                  >
                    <option value="major">{labels.opt_major}</option>
                    <option value="minor">{labels.opt_minor}</option>
                  </select>
                  <button
                    onClick={handleScaleShow}
                    className="bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-1 rounded text-sm transition"
                  >
                    {labels.btn_show}
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
                  <h4 className="font-bold text-sm text-slate-700 mb-3">{labels.subtitle_notes}</h4>
                  <div className="flex flex-wrap gap-2">
                    {scalePatterns[scaleType].map((interval) => {
                      const rootIdx = notes.indexOf(scaleRoot as (typeof notes)[number]);
                      const note = notes[(rootIdx + interval) % 12];
                      return (
                        <span key={`${interval}-${note}`} className="bg-emerald-100 text-emerald-800 px-2 py-1 rounded text-xs font-bold border border-emerald-200">
                          {note}
                        </span>
                      );
                    })}
                  </div>
                </div>
                <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 h-[180px]">
                  <h4 className="font-bold text-sm text-slate-700 mb-3">{labels.subtitle_structure}</h4>
                  <div className="h-[120px]">
                    <ScaleChart data={scaleType === 'major' ? scalePatterns.major : scalePatterns.minor} type={scaleType} />
                  </div>
                </div>
              </div>
            </section>

            <section ref={sectionRefs.chords} id="chords" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <span className="text-purple-500">🎹</span> <span>{labels.title_chords}</span>
                </h2>
                <button className="flex items-center gap-1 bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs font-bold border border-purple-200">
                  <Sparkles className="w-3 h-3" /> {labels.btn_analyze}
                </button>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">{labels.label_root}</label>
                    <div className="flex flex-wrap gap-2" id="chord-root-container">
                      {notes.map((n) => (
                        <button
                          key={n}
                          onClick={() => setChordRoot(n)}
                          className={classNames(
                            'w-8 h-8 flex items-center justify-center rounded text-xs font-bold border transition',
                            chordRoot === n
                              ? 'bg-purple-600 text-white border-purple-600'
                              : 'bg-white text-slate-600 border-slate-200 hover:border-purple-300'
                          )}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">{labels.label_quality}</label>
                    <div className="grid grid-cols-2 gap-2">
                      {chordTypes.map((t) => (
                        <button
                          key={t.val}
                          onClick={() => setChordType(t.val)}
                          className={classNames(
                            'chord-type-btn px-2 py-1 rounded border text-xs text-left transition',
                            chordType === t.val
                              ? 'bg-purple-50 border-purple-300 text-purple-700'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-purple-50'
                          )}
                        >
                          {lang === 'zh' ? t.zh : t.en}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">{labels.label_inversion}</label>
                    <div className="flex gap-2">
                      {[0, 1, 2].map((inv) => (
                        <button
                          key={inv}
                          onClick={() => setInversion(inv)}
                          className={classNames(
                            'inv-btn px-3 py-1 rounded text-xs flex-1 transition',
                            inversion === inv
                              ? 'bg-purple-600 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-purple-100'
                          )}
                        >
                          {inv === 0 ? labels.inv_root : inv === 1 ? labels.inv_1st : labels.inv_2nd}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-2 bg-slate-50 rounded-xl p-6 border border-slate-100 flex flex-col justify-center items-center">
                  <div className="text-5xl font-black text-slate-800 mb-4 tracking-tighter">
                    {chordRoot}
                    {chordSuffix[chordType]}
                  </div>
                  <div className="flex gap-4 text-lg text-slate-600 font-mono mb-6">
                    {chordVisuals.displayNotes.map((n) => (
                      <span key={n}>{n}</span>
                    ))}
                  </div>
                  <div className="w-full bg-white p-4 rounded-lg border border-slate-200 text-sm text-slate-500 text-center">
                    <p>{chordVisuals.desc}</p>
                  </div>
                </div>
              </div>
            </section>

            <section ref={sectionRefs.rhythm} id="rhythm" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <span className="text-rose-500">🥁</span> <span>{labels.title_rhythm}</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <div className="bg-slate-900 text-white rounded-xl p-6 text-center mb-4">
                    <div className="text-xs uppercase tracking-widest text-slate-400 mb-1">TEMPO (BPM)</div>
                    <div className="text-5xl font-black font-mono mb-4 text-rose-400">{bpm}</div>
                    <input
                      type="range"
                      min={40}
                      max={200}
                      value={bpm}
                      onChange={(e) => setBpm(Number(e.target.value))}
                      className="w-full mb-4 accent-rose-500 cursor-pointer"
                    />
                    <div className="flex justify-center gap-4 items-center">
                      <button
                        id="play-btn"
                        onClick={toggleMetronome}
                        className={classNames(
                          'px-8 py-2 rounded-full font-bold transition shadow-lg shadow-rose-900/50',
                          isPlaying ? 'bg-slate-600' : 'bg-rose-600 hover:bg-rose-700'
                        )}
                      >
                        {isPlaying ? labels.btn_stop : labels.btn_play}
                      </button>
                      <div id="beat-light" className="w-8 h-8 rounded-full bg-slate-700 border-2 border-slate-600 transition-colors beat-indicator" />
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-bold text-slate-700 mb-4 text-sm">{labels.subtitle_duration}</h3>
                  <div className="h-[200px]">
                    <RhythmChart lang={lang} />
                  </div>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>

      <footer className="fixed bottom-0 left-0 right-0 h-40 bg-white border-t border-slate-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-50 flex flex-col justify-center">
        <div className="w-full h-32 overflow-x-auto overflow-y-hidden flex justify-center">
          <Piano
            notes={pianoNotes}
            active={activeKeys}
            onPress={(note) => playNote(note.index, note.note)}
            className="h-full"
          />
        </div>
      </footer>

      <button
        onClick={() => setAiOpen((v) => !v)}
        className="fixed bottom-48 right-6 w-12 h-12 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-xl flex items-center justify-center transition-transform hover:scale-110 z-50 group"
      >
        <Bot className="w-6 h-6" />
        <span className="absolute right-full mr-3 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
          {labels.btn_ai_tutor}
        </span>
      </button>

      {aiOpen && (
        <div className="fixed bottom-64 right-6 w-80 md:w-96 h-[450px] bg-white rounded-xl shadow-2xl border border-slate-200 z-50 flex flex-col">
          <div className="bg-blue-600 text-white p-3 rounded-t-xl flex justify-between items-center shrink-0">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              <h3 className="font-bold text-sm">{labels.title_ai_chat}</h3>
            </div>
            <button onClick={() => setAiOpen(false)} className="hover:bg-blue-700 p-1 rounded">
              ✕
            </button>
          </div>
          <div className="flex-grow overflow-y-auto p-4 space-y-3 bg-slate-50 text-sm">
            {aiMessages.map((m, idx) => (
              <div key={idx} className={classNames('flex gap-2', { 'flex-row-reverse': m.from === 'user' })}>
                <div
                  className={classNames('w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs', {
                    'bg-blue-100': m.from === 'bot',
                    'bg-slate-200': m.from === 'user'
                  })}
                >
                  {m.from === 'bot' ? '🤖' : '👤'}
                </div>
                <div
                  className={classNames('p-2 rounded border text-xs shadow-sm', {
                    'bg-white border-slate-100 text-slate-700': m.from === 'bot',
                    'bg-blue-600 text-white border-blue-600': m.from === 'user'
                  })}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>
          <div className="p-3 border-t border-slate-200 bg-white rounded-b-xl shrink-0">
            <div className="flex gap-2">
              <input
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendAi()}
                placeholder="..."
                className="flex-grow border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={sendAi}
                disabled={aiLoading}
                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg transition disabled:bg-slate-400"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
