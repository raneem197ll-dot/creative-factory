import { COLOR_SIMS } from './colors.js';
import { photo } from './studio.js';
import * as R from './rest.js';
import { simplicity, account } from './layout.js';
export const SIMS = {
  colors: COLOR_SIMS,
  identity: [{ name: 'صمّمي الهوية', make: R.brand }, { name: 'خطوط الشعار', make: R.logoWall }, { name: 'الاتساق', make: R.consistency }],
  type: [{ name: 'الخطوط', make: R.typeLab }],
  design: [{ name: 'جرّاحة الملصق', make: R.surgery }, { name: 'بسيط أم مزدحم', make: simplicity }],
  photo: [{ name: 'الاستوديو', make: photo }],
  market: [{ name: 'الجمهور', make: R.audience }, { name: 'قياس الأداء', make: R.metrics }],
  content: [{ name: 'الخطّاف والمنصّات', make: R.hooks }, { name: 'رتّبي حسابك', make: account }],
  campaign: [{ name: 'التقويم', make: R.calendar }, { name: 'قمع الأداء', make: R.metrics }],
  apply: [{ name: 'صمّمي منشورك', make: R.studioPost }],
};
