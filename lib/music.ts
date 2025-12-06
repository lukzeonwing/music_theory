export const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
export type Note = (typeof notes)[number];

export interface PianoNote {
  note: Note;
  octave: number;
  id: string;
  index: number;
}

export const buildPianoNotes = (startOctave = 2, endOctave = 5): PianoNote[] => {
  const result: PianoNote[] = [];
  let idx = 0;
  for (let octave = startOctave; octave <= endOctave; octave += 1) {
    notes.forEach((note) => {
      result.push({ note, octave, id: `${note}${octave}`, index: idx });
      idx += 1;
    });
  }
  return result;
};

export const chordFormulas = {
  major: { intervals: [0, 4, 7], desc_zh: '根音 + 大三度 + 小三度', desc_en: 'Root + Maj3 + Min3' },
  minor: { intervals: [0, 3, 7], desc_zh: '根音 + 小三度 + 大三度', desc_en: 'Root + Min3 + Maj3' },
  dim: { intervals: [0, 3, 6], desc_zh: '根音 + 小三度 + 小三度', desc_en: 'Root + Min3 + Min3' },
  aug: { intervals: [0, 4, 8], desc_zh: '根音 + 大三度 + 大三度', desc_en: 'Root + Maj3 + Maj3' },
  maj7: { intervals: [0, 4, 7, 11], desc_zh: '大三和弦 + 大三度', desc_en: 'Maj Triad + Maj3' },
  '7': { intervals: [0, 4, 7, 10], desc_zh: '大三和弦 + 小三度', desc_en: 'Maj Triad + Min3' },
  m7: { intervals: [0, 3, 7, 10], desc_zh: '小三和弦 + 小三度', desc_en: 'Min Triad + Min3' }
};

export type ChordType = keyof typeof chordFormulas;

export const chordTypes = [
  { val: 'major', zh: '大三 (Major)', en: 'Major' },
  { val: 'minor', zh: '小三 (Minor)', en: 'Minor' },
  { val: 'dim', zh: '减三 (Dim)', en: 'Diminished' },
  { val: 'aug', zh: '增三 (Aug)', en: 'Augmented' },
  { val: 'maj7', zh: '大七 (Maj7)', en: 'Major 7' },
  { val: '7', zh: '属七 (7)', en: 'Dominant 7' },
  { val: 'm7', zh: '小七 (m7)', en: 'Minor 7' }
] as const;

export const scalePatterns = {
  major: [0, 2, 4, 5, 7, 9, 11, 12],
  minor: [0, 2, 3, 5, 7, 8, 10, 12]
};
export type ScaleType = keyof typeof scalePatterns;

export const intervalNames = {
  zh: ['纯一度', '小二度', '大二度', '小三度', '大三度', '纯四度', '三全音', '纯五度', '小六度', '大六度', '小七度', '大七度'],
  en: ['Perfect Unison', 'Minor 2nd', 'Major 2nd', 'Minor 3rd', 'Major 3rd', 'Perfect 4th', 'Tritone', 'Perfect 5th', 'Minor 6th', 'Major 6th', 'Minor 7th', 'Major 7th']
};

export const intervalTable = {
  zh: [
    { deg: '1度', name: '纯一度', semi: '0' },
    { deg: '2度', name: '小二度 / 大二度', semi: '1 / 2' },
    { deg: '3度', name: '小三度 / 大三度', semi: '3 / 4' },
    { deg: '4度', name: '纯四度', semi: '5' },
    { deg: '5度', name: '减五 / 纯五', semi: '6 / 7' },
    { deg: '8度', name: '纯八度', semi: '12' }
  ],
  en: [
    { deg: '1st', name: 'Perfect Unison', semi: '0' },
    { deg: '2nd', name: 'Minor / Major', semi: '1 / 2' },
    { deg: '3rd', name: 'Minor / Major', semi: '3 / 4' },
    { deg: '4th', name: 'Perfect 4th', semi: '5' },
    { deg: '5th', name: 'Dim / Perfect 5th', semi: '6 / 7' },
    { deg: '8ve', name: 'Perfect Octave', semi: '12' }
  ]
};

export const i18nData = {
  zh: {
    app_title: '乐理探索者',
    nav_basics: '基础 & 键盘',
    nav_intervals: '音程',
    nav_scales: '调式',
    nav_chords: '和弦',
    nav_rhythm: '节奏',
    collapse_menu: '收起菜单',
    expand_menu: '展开菜单',
    title_basics: '🎹 钢琴键盘与基础',
    desc_basics: '标准钢琴有88个键。所有的乐理概念都可以在键盘上找到答案。',
    piano_instruction: '请使用屏幕最下方的固定钢琴键盘进行查看和交互。上方操作的结果也会在那里显示。',
    card_notes: '音名系统',
    card_steps: '全音与半音',
    card_selection: '当前选择',
    selection_placeholder: '点击下方键盘',
    btn_reset: '重置键盘',
    semitone: '半音:',
    semitone_desc: '相邻两键',
    wholetone: '全音:',
    wholetone_desc: '隔一个键',
    title_intervals: '音程',
    btn_quiz: '生成练习',
    label_root: '根音',
    label_top: '冠音',
    btn_calc: '计算',
    unit_semitones: '半音',
    btn_toggle_answer: '显示/隐藏答案',
    title_interval_ref: '度数速查表',
    th_degree: '度数',
    th_name: '名称',
    th_semitones: '半音数',
    title_scales: '自然调式 (Scales)',
    opt_major: '自然大调 (Major)',
    opt_minor: '自然小调 (Minor)',
    btn_show: '显示',
    subtitle_notes: '音阶构成',
    msg_click_show: '请点击“显示”',
    subtitle_structure: '音程结构',
    title_chords: '和弦',
    btn_analyze: 'AI 分析',
    label_quality: '性质',
    label_inversion: '转位',
    inv_root: '原位',
    inv_1st: '第一转位',
    inv_2nd: '第二转位',
    title_rhythm: '节奏',
    btn_play: '播放',
    btn_stop: '停止',
    subtitle_duration: '音符时值比例 (4/4拍)',
    btn_ai_tutor: 'AI 助教',
    title_ai_chat: 'AI 乐理助教',
    msg_ai_intro: '你好！我是你的 AI 乐理助教。有什么关于乐理的问题都可以问我。',
    ai_prompt_prefix: '请用简洁、生动的中文回答乐理问题：'
  },
  en: {
    app_title: 'Theory Explorer',
    nav_basics: 'Basics & Keys',
    nav_intervals: 'Intervals',
    nav_scales: 'Scales',
    nav_chords: 'Chords',
    nav_rhythm: 'Rhythm',
    collapse_menu: 'Collapse',
    expand_menu: 'Expand',
    title_basics: '🎹 Keyboard & Basics',
    desc_basics: 'Standard piano has 88 keys. All theory concepts map here.',
    piano_instruction: 'Use the fixed Piano Keyboard at the bottom for interaction. Visuals will appear there.',
    card_notes: 'Note Names',
    card_steps: 'Steps',
    card_selection: 'Selection',
    selection_placeholder: 'Click keyboard below',
    btn_reset: 'Reset Keys',
    semitone: 'Half Step:',
    semitone_desc: 'Adjacent keys',
    wholetone: 'Whole Step:',
    wholetone_desc: 'Skip one key',
    title_intervals: 'Intervals',
    btn_quiz: 'AI Quiz',
    label_root: 'Root',
    label_top: 'Top',
    btn_calc: 'Calculate',
    unit_semitones: 'semitones',
    btn_toggle_answer: 'Show/Hide Answer',
    title_interval_ref: 'Interval Reference',
    th_degree: 'Degree',
    th_name: 'Name',
    th_semitones: 'Semitones',
    title_scales: 'Natural Scales',
    opt_major: 'Major',
    opt_minor: 'Minor',
    btn_show: 'Show',
    subtitle_notes: 'Notes',
    msg_click_show: 'Click "Show"',
    subtitle_structure: 'Interval Structure',
    title_chords: 'Chords',
    btn_analyze: 'AI Analyze',
    label_quality: 'Quality',
    label_inversion: 'Inversion',
    inv_root: 'Root Pos',
    inv_1st: '1st Inv',
    inv_2nd: '2nd Inv',
    title_rhythm: 'Rhythm',
    btn_play: 'Play',
    btn_stop: 'Stop',
    subtitle_duration: 'Note Values (4/4)',
    btn_ai_tutor: 'AI Tutor',
    title_ai_chat: 'AI Music Tutor',
    msg_ai_intro: 'Hello! I am your AI Music Theory Tutor. Ask me anything.',
    ai_prompt_prefix: 'Please answer this music theory question concisely in English:'
  }
};

export type Lang = keyof typeof i18nData;

export const chordSuffix: Record<ChordType, string> = {
  major: '',
  minor: 'm',
  dim: 'dim',
  aug: 'aug',
  maj7: 'maj7',
  '7': '7',
  m7: 'm7'
};
