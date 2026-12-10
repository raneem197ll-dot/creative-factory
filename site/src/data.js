import { ROOMS } from './content.js';
const I = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICONS = {
  colors: I('<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.7-.8 1.7-1.7 0-1.2-1-1.5-1-2.5 0-.9.7-1.5 1.7-1.5H17a4 4 0 0 0 4-4c0-4.600-4-8.300-9-8.300z"/><circle cx="7.500" cy="11" r="1"/><circle cx="10.500" cy="7.300" r="1"/><circle cx="15" cy="7.600" r="1"/>'),
  identity: I('<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9z"/><path d="M12 8.500l1.100 2.300 2.500.300-1.800 1.800.500 2.500-2.300-1.200-2.300 1.200.500-2.500-1.800-1.800 2.500-.300z"/>'),
  type: I('<path d="M4 7V5h16v2M12 5v14M9 19h6"/>'),
  design: I('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 9v12"/>'),
  photo: I('<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.500"/>'),
  market: I('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'),
  content: I('<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12.500h5"/>'),
  campaign: I('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 15l2 2 4-4"/>'),
  apply: I('<path d="M12 15c-3-3-3-3 0-8 2-3 5-4 8-4 0 3-1 6-4 8-4 3-5 4-4 4z"/><path d="M9 11H5l3-3h3M13 15v4l3-3v-3M6 18l-2 2"/>'),
  book: I('<path d="M5 4a2 2 0 0 1 2-2h12v17H7a2 2 0 0 0-2 2z"/><path d="M5 21a2 2 0 0 0 2 1h12v-3M9 7h6M9 10.500h4"/>'),
  plus: I('<path d="M12 5v14M5 12h14"/>'),
  left: I('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  right: I('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  home: I('<path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6"/>'),
};
const beats = (...names) => names.flatMap(n => ROOMS.find(r => r.name === n).beats);
export const LABS = [
  { id: 'colors', name: 'مختبر الألوان', c: 0, accent: '#FFD08A', beats: beats('غرفة الألوان') },
  { id: 'identity', name: 'مصنع الهوية', c: 1, accent: '#F5C9D8', beats: beats('غرفة الهوية') },
  { id: 'type', name: 'مختبر الخطوط', c: 2, accent: '#F3E7B0', beats: beats('غرفة الخطوط') },
  { id: 'design', name: 'هندسة التصميم', c: 1, accent: '#FFD08A', beats: beats('ورشة التصميم') },
  { id: 'photo', name: 'استوديو التصوير', c: 0, accent: '#F5C9D8', beats: beats('استوديو التصوير') },
  { id: 'market', name: 'غرفة التسويق', c: 2, accent: '#FFD08A', beats: beats('غرفة التسويق') },
  { id: 'content', name: 'هندسة المحتوى', c: 0, accent: '#F3E7B0', beats: beats('غرفة المحتوى') },
  { id: 'campaign', name: 'غرفة الحملة', c: 1, accent: '#F5C9D8', beats: beats('غرفة الحملة') },
  { id: 'apply', name: 'التطبيق والإطلاق', c: 2, accent: '#F3E7B0', beats: beats('معمل التطبيق', 'الإطلاق') },
];
