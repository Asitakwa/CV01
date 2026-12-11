export type Lang = 'zh' | 'en';

export type StageId = 'earth' | 'china' | 'zhengzhou' | 'chengdu' | 'hongkong' | 'capabilities';

export interface BilingualText {
  zh: string;
  en: string;
}

export interface CityMetric {
  value: string;
  label: BilingualText;
}

export interface CityHighlight {
  tag: BilingualText;
  title: BilingualText;
  period: string;
  points: BilingualText[];
}

export interface CityChapter {
  id: 'zhengzhou' | 'chengdu' | 'hongkong';
  order: string;
  name: BilingualText;
  coordsLabel: string;
  lat: number;
  lon: number;
  accentHex: string;
  period: string;
  roleTheme: BilingualText;
  summary: BilingualText;
  metrics: CityMetric[];
  highlights: CityHighlight[];
}

export interface CapabilityPillar {
  code: string;
  icon: string;
  title: BilingualText;
  subtitle: BilingualText;
  items: BilingualText[];
  tags: string[];
}

export interface ExperienceMilestone {
  id: string;
  index: string;
  year: string;
  location: BilingualText;
  role: BilingualText;
  title: BilingualText;
  subtitleEn: string;
  detail: BilingualText;
  highlights: BilingualText[];
  tags: string[];
}

export interface HonorRow {
  year: string;
  title: BilingualText;
  category: BilingualText;
}

export interface BoardBlock {
  kicker: BilingualText;
  heading: BilingualText;
  body: BilingualText;
  accent?: string;
  badge?: string;
}

export interface PortfolioSpread {
  index: string;
  caption: BilingualText;
  kind: 'hero-image' | 'diagram-image' | 'editorial-board' | 'dunhuang-mechanics';
  image?: string;
  imageAlt?: BilingualText;
  boardEyebrow?: BilingualText;
  boardTitle?: BilingualText;
  boardSummary?: BilingualText;
  swatches?: { name: BilingualText; hex: string; note: BilingualText }[];
  blocks?: BoardBlock[];
}

export interface PortfolioProject {
  id: string;
  index: string;
  coverImage: string;
  titleZh: string;
  titleEn: string;
  categories: BilingualText;
  scope: BilingualText;
  period: string;
  role: BilingualText;
  summary: BilingualText;
  curatorialNote: BilingualText;
  specs: { label: BilingualText; value: BilingualText }[];
  spreads: PortfolioSpread[];
}

export const PROFILE = {
  name: {
    zh: '張睿淼',
    en: 'ZHANG RUIMIAO',
  },
  monogram: 'ZRM',
  heroKicker: {
    zh: 'CV & PORTFOLIO 2026 / 藝術科技 · 內容生態 · AI 協同',
    en: 'CV & PORTFOLIO 2026 / ARTTECH · CONTENT · AI WORKFLOW',
  },
  heroTitle: {
    zh: '張睿淼',
    en: 'ZHANG RUIMIAO',
  },
  heroSubtitle: {
    zh: '藝術管理本科、嶺南大學藝術科技與商業碩士在讀。以數據洞察與 AI 人機協同為引擎，用影像敘事、文化創意與交互裝置連結當代藝術與商業實踐。',
    en: 'BA in Arts Management & MSc in ArtTech and Business candidate at Lingnan University. Uniting data insight, AI human-in-the-loop workflows, visual storytelling, and interactive media.',
  },
  chinaOneLiner: {
    zh: '沿著鄭州 → 成都 → 香港三城時間軸——從影像敘事教學啟蒙、2.5 年頭部內容平台 AI 協同與數據運營，到香港藝術科技與商業進階，持續以內容判斷力、流程提效與視覺表達驅動高價值產出。',
    en: 'Following a chronological arc across Zhengzhou → Chengdu → Hong Kong — evolving from visual storytelling mentorship and 2.5 years of major-platform AI-augmented content operations into ArtTech & Business graduate study, turning editorial judgment, workflow automation, and visual craft into measurable impact.',
  },
  contact: {
    phone: '+852 6952 3690',
    email: '524679116@qq.com',
    location: {
      zh: '中國 · 香港',
      en: 'Hong Kong, China',
    },
    languages: {
      zh: '普通話（二甲）· 英語 IELTS 6 · 日語 JLPT N4',
      en: 'Mandarin (2A) · English (IELTS 6) · Japanese (JLPT N4)',
    },
  },
  cities: [
    {
      id: 'zhengzhou',
      order: '01',
      name: { zh: '鄭州', en: 'ZHENGZHOU' },
      coordsLabel: '34.75° N · 113.63° E',
      lat: 34.7466,
      lon: 113.6253,
      accentHex: '#e2ff3d',
      period: '2019',
      roleTheme: {
        zh: '影像敘事教學 · 短片全流程輔導',
        en: 'Visual Storytelling Mentorship · End-to-End Film Coaching',
      },
      summary: {
        zh: '軌跡起點在鄭州：將影視編導方法論轉化為可傳遞的教學與現場統籌力，帶領 30 餘名學員完成從創意發想到成片剪輯的完整影像創作閉環。',
        en: 'The journey begins in Zhengzhou: translating film directing fundamentals into structured mentorship and hands-on production coaching, guiding 30+ students through complete short-film creation.',
      },
      metrics: [
        { value: '30+', label: { zh: '深度輔導編導學員', en: 'Students Mentored' } },
        { value: '100%', label: { zh: '短片全流程落地閉環', en: 'Full-Cycle Production' } },
        { value: 'A → Z', label: { zh: '籌備 · 拍攝 · 剪輯統籌', en: 'Prep · Shoot · Edit' } },
      ],
      highlights: [
        {
          tag: { zh: '教學與現場統籌', en: 'MENTORSHIP & PRODUCTION' },
          title: { zh: '鄭州青蘋果藝術培訓機構｜編導基礎教學與短片製作輔導', en: 'Zhengzhou Green Apple Art Institute | Film Directing Mentorship' },
          period: '2019.07 – 2019.08',
          points: [
            {
              zh: '協助主講教師完成 30 餘名學生的編導基礎課程體系教學，拆解視聽語言、敘事結構與分鏡思維。',
              en: 'Co-delivered core film directing curriculum to 30+ students, breaking down visual grammar, story architecture, and shot planning.',
            },
            {
              zh: '全程跟進並輔導學生完成短片作業的選題籌備、現場機位拍攝與後期剪輯調色，鍛鍊高強度多組並行溝通與成片把控能力。',
              en: 'Guided student teams end-to-end across pre-production, on-set cinematography, and post-production editing under tight schedules.',
            },
          ],
        },
      ],
    },
    {
      id: 'chengdu',
      order: '02',
      name: { zh: '成都', en: 'CHENGDU' },
      coordsLabel: '30.57° N · 104.07° E',
      lat: 30.5728,
      lon: 104.0668,
      accentHex: '#f5f3ef',
      period: '2018 – 2024',
      roleTheme: {
        zh: '內容生態實戰 · AI 協同落地 · 藝術管理根基',
        en: 'Content Ecosystem · AI Human-in-the-Loop · Arts Management',
      },
      summary: {
        zh: '深耕成都六年：從四川傳媒學院藝術管理與紀錄片編導起步，到在嗶哩嗶哩（Bilibili）歷練 2.5 年內容生態運營、AI 標註人機協同與數據復盤，並沉澱出可複用的高速內容工作流。',
        en: 'Six formative years in Chengdu: combining an Arts Management degree and award-nominated documentary direction with 2.5 years at Bilibili driving AI-assisted content labeling, compliance strategy, data analytics, and high-efficiency editorial templates.',
      },
      metrics: [
        { value: '2.5 YRS', label: { zh: 'Bilibili 內容生態實戰', en: 'Bilibili Ecosystem Exp.' } },
        { value: '< 1 HR', label: { zh: '單篇選題籌備提效', en: 'Topic Prep Compressed' } },
        { value: 'NOMINEE', label: { zh: '紀錄片優秀作品提名', en: 'Documentary Nomination' } },
      ],
      highlights: [
        {
          tag: { zh: '核心實戰成果', en: 'PLATFORM IMPACT' },
          title: { zh: '嗶哩嗶哩（Bilibili）｜內容生態、AI 協同與數據運營', en: 'Bilibili | Content Ecosystem, AI Workflow & Data Analytics' },
          period: '2022.06 – 2024.12',
          points: [
            {
              zh: 'AI 標註體系人機協同落地：主導運營側標籤校對與人工復核，將模型輸出轉化為可用於分發決策的高精度標籤，動態調優推薦位配置。',
              en: 'Operationalized human-in-the-loop AI annotation: audited and calibrated model outputs into actionable distribution tags, directly refining recommendation slot strategies.',
            },
            {
              zh: '內容安全與推薦策略迭代：結合輿情變化優化審核規則，聯動產品與算法團隊輸出內容質量標籤，深度把握 ACG 與泛文化社區用戶語言。',
              en: 'Strengthened content compliance and recommendation quality alongside product and algorithm teams, mastering ACG & youth-culture audience dynamics.',
            },
            {
              zh: '數據監測看板與流程提效：參與搭建播放、互動、完播趨勢監測看板並週度復盤；將資料檢索與初稿環節模板化，單篇選題準備由數小時壓縮至 1 小時內。',
              en: 'Co-built weekly retention & engagement monitoring dashboards; templatized research and drafting pipelines to cut per-topic prep time from hours to under 1 hour.',
            },
          ],
        },
        {
          tag: { zh: '影像實踐 × 學術根基', en: 'PRODUCTION & ACADEMICS' },
          title: { zh: '四川傳媒學院（藝術管理本科）× 成都那特文化 × 閬中紀錄片', en: 'Sichuan Univ. of Media & Comms · Nate Culture · Documentary' },
          period: '2018.09 – 2022.06',
          points: [
            {
              zh: '《閬中古城》文化紀錄片（編導組）：獨立負責前期選題調研與分鏡腳本撰寫，成片獲學院優秀實習作品評選提名。',
              en: 'Directed research and storyboarding for cultural documentary "Ancient City of Langzhong", earning College Outstanding Project Nomination.',
            },
            {
              zh: '成都那特文化現場采編：獨立完成多支文化活動宣傳短視頻的現場拍攝、剪輯與社媒矩陣發佈；在校獲二等獎學金、優秀班幹部及「青春中國」書畫三等獎。',
              en: 'Independently shot and edited multi-channel promotional videos for Chengdu Nate Culture; awarded Second-Class Scholarship and provincial art honors.',
            },
          ],
        },
      ],
    },
    {
      id: 'hongkong',
      order: '03',
      name: { zh: '香港', en: 'HONG KONG' },
      coordsLabel: '22.32° N · 114.17° E',
      lat: 22.3193,
      lon: 114.1694,
      accentHex: '#a3e635',
      period: '2025 – 2027',
      roleTheme: {
        zh: '藝術科技與商業進階 · 生成式 AI 與交互裝置探索',
        en: 'ArtTech & Business MSc · GenAI & Interactive Art Lab',
      },
      summary: {
        zh: '躍遷至香港國際文化樞紐：攻讀嶺南大學藝術科技與商業理學碩士（MScATB），並持續深化生成式 AI 影像、文化創意禮品設計與互動藝術裝置實踐，構建「藝術審美 × 商業邏輯 × 科技落地」的複合競爭力。',
        en: 'Advancing in Hong Kong’s international cultural hub: pursuing an MSc in ArtTech and Business at Lingnan University while developing generative-AI visual workflows, China Gifts cultural-creative design, and interactive museum installations.',
      },
      metrics: [
        { value: 'MScATB', label: { zh: '嶺南大學藝術科技碩士', en: 'Lingnan Univ. MSc' } },
        { value: '3 LANG', label: { zh: '普通話 · 英語 · 日語', en: 'ZH · EN · JP Fluent' } },
        { value: 'ARTTECH', label: { zh: '文創產品 × 體感裝置', en: 'Gifts × Interactive Art' } },
      ],
      highlights: [
        {
          tag: { zh: '前沿學術進階', en: 'GRADUATE EVOLUTION' },
          title: { zh: '嶺南大學（香港）｜藝術科技與商業理學碩士（MScATB）', en: 'Lingnan University (Hong Kong) | MSc in ArtTech & Business' },
          period: '2026.09 – 2027（預計）',
          points: [
            {
              zh: '系統拓展藝術科技（ArtTech）、文化商業模式與體驗經濟的前沿方法論，連結粵港澳大灣區與國際文化創意生態。',
              en: 'Advancing interdisciplinary mastery at the intersection of ArtTech, cultural commerce, and experiential media across Hong Kong and the Greater Bay Area.',
            },
          ],
        },
        {
          tag: { zh: '主動躍遷與 AI 實踐', en: 'AI CONTENT LAB' },
          title: { zh: '主動轉換期｜生成式 AI 輔助影像與結構化內容創作', en: 'Self-Directed Evolution | Generative AI Visual & Content Workflows' },
          period: '2025.01 – 2026.08',
          points: [
            {
              zh: '高頻探索生成式 AI 在信息檢索、結構化歸納、腳本初稿與影像素材輔助生產中的邊界，堅持以提示詞拆解 + 人工事實與合規校驗保證高標準穩定輸出。',
              en: 'Engineered prompt-decomposed generative AI workflows for research synthesis, scripting, and visual ideation — paired with rigorous human fact and compliance verification.',
            },
            {
              zh: '兼具普通話（二級甲等）、英語（IELTS 6）與日語（JLPT N4）三語能力，支持跨文化內容洞察與國際項目協作。',
              en: 'Equipped with trilingual fluency (Mandarin Level 2A, English IELTS 6, Japanese JLPT N4) for cross-cultural creative collaboration.',
            },
          ],
        },
      ],
    },
  ] as CityChapter[],

  impactStats: [
    { value: '2.5', sup: '+YRS', label: { zh: '頭部平台內容生態與 AI 協同實戰', en: 'Major Platform Ops & AI Workflow' } },
    { value: '<1', sup: 'HR', label: { zh: '模板化提效：選題籌備由數小時壓至 1 小時內', en: 'Workflow Boost: Hours Cut to <1 Hour' } },
    { value: '30', sup: '+', label: { zh: '全流程影像編導與短片創作指導學員', en: 'Film Directing Students Coached' } },
    { value: '3', sup: 'LANG', label: { zh: '普通話二甲 · 英語 IELTS 6 · 日語 N4', en: 'Mandarin 2A · IELTS 6 · JLPT N4' } },
  ],

  tagCloud: [
    'AI HUMAN-IN-THE-LOOP',
    'CONTENT STRATEGY',
    'DATA DASHBOARD',
    'PROMPT ENGINEERING',
    'ARTTECH INSTALLATION',
    'CULTURAL PACKAGING',
    'UNITY / MEDIAPIPE',
    'PREMIERE PRO',
    'AFTER EFFECTS',
    'DOCUMENTARY STORYBOARD',
    'ACG / IP ECOLOGY',
    'TRILINGUAL ZH·EN·JP',
  ],

  capabilities: [
    {
      code: '01',
      icon: '◈',
      title: { zh: 'AI 人機協同與流程提效', en: 'AI Human-in-the-Loop & Efficiency' },
      subtitle: { zh: '懂模型邊界，更懂如何把判斷力轉化為可複用生產力', en: 'Turning generative AI & human judgment into scalable pipelines' },
      items: [
        { zh: '具備 Bilibili 運營側 AI 標註體系人機協同實戰，清晰界定「模型提速」與「人工把關」的決策邊界。', en: 'Proven Bilibili AI labeling human-in-the-loop operations, calibrating model outputs into distribution decisions.' },
        { zh: '善用生成式 AI 執行提示詞拆解、資料歸納、腳本初稿與影像素材輔助，並逐條完成事實與合規校驗。', en: 'Prompt-engineered research synthesis, script drafting, and visual production with strict factual & compliance verification.' },
        { zh: '將競品調研、選題收集與初稿流程標準化為可複用模板，單篇籌備耗時從數小時壓縮至 1 小時內。', en: 'Templatized repetitive editorial workflows, cutting single-topic preparation from hours to under 1 hour.' },
      ],
      tags: ['AI Annotation', 'Prompt Engineering', 'SOP Templates', 'HITL Calibration'],
    },
    {
      code: '02',
      icon: '◎',
      title: { zh: '內容生態策略與數據復盤', en: 'Content Strategy & Data Analytics' },
      subtitle: { zh: '用數據看板驗證直覺，以社區語境驅動分發增長', en: 'Data-backed editorial decisions grounded in community culture' },
      items: [
        { zh: '2.5 年頭部平台實戰，精通內容分發與推薦位邏輯、安全合規規則優化及 ACG / 泛文化 IP 生態語境。', en: '2.5 years mastering distribution mechanics, recommendation slots, content governance, and ACG/IP ecosystems.' },
        { zh: '參與搭建用戶內容數據監測看板，追蹤播放、互動與完播趨勢，輸出可執行的選題方向迭代建議。', en: 'Co-built content performance dashboards tracking views, engagement, and completion rates to steer editorial focus.' },
        { zh: '熟練運用 Excel 數據透視表與函數完成數據清洗、分組對比與週報復盤。', en: 'Proficient in Excel pivot tables, formulas, data cleaning, cohort comparisons, and weekly trend reporting.' },
      ],
      tags: ['Data Dashboard', 'Excel Analytics', 'ACG / IP Ecology', 'Governance'],
    },
    {
      code: '03',
      icon: '△',
      title: { zh: '全流程影像敘事與視覺製作', en: 'End-to-End Visual Storytelling' },
      subtitle: { zh: '從選題分鏡到現場拍攝與後期剪輯的完整執行閉環', en: 'Complete creative execution from storyboard to final cut' },
      items: [
        { zh: '具備文化活動與紀錄片前期選題調研、分鏡腳本撰寫、單反/微單現場拍攝與多平台短視頻剪輯能力。', en: 'Hands-on mastery of documentary research, storyboarding, DSLR/mirrorless filming, and multi-channel editing.' },
        { zh: '熟練使用 Premiere Pro、After Effects、Photoshop 與剪映完成剪輯、字幕設計與基礎調色。', en: 'Skilled in Premiere Pro, After Effects, Photoshop, and CapCut for editing, motion titles, and color grading.' },
        { zh: '代表作《閬中古城》文化紀錄片獲學院優秀實習作品提名，並獨立交付多支文化機構宣傳短片。', en: 'Storyboarding & research lead for nominated documentary "Ancient City of Langzhong" plus multiple cultural promo films.' },
      ],
      tags: ['Premiere Pro', 'After Effects', 'Photoshop', 'DSLR / Mirrorless'],
    },
    {
      code: '04',
      icon: '❖',
      title: { zh: '藝術科技 × 商業跨界與多語視野', en: 'ArtTech × Business & Global Vision' },
      subtitle: { zh: '連結審美洞察、文化產品轉化與跨文化協作', en: 'Uniting aesthetic sensibility, cultural commerce, and trilingual fluency' },
      items: [
        { zh: '藝術管理本科 × 嶺南大學藝術科技與商業理學碩士（MScATB），兼具文化項目管理、文創轉化與交互裝置策劃視角。', en: 'Arts Management BA + Lingnan University MSc in ArtTech & Business, bridging cultural management, gifting IP, and interactive installations.' },
        { zh: '普通話（二級甲等）、英語（IELTS 6）、日語（JLPT N4）三語協作，敏銳捕捉中日英跨語境文化趨勢。', en: 'Trilingual capability across Mandarin, English (IELTS 6), and Japanese (JLPT N4) for cross-regional trend insight.' },
      ],
      tags: ['ArtTech', 'Cultural Commerce', 'IELTS 6', 'JLPT N4'],
    },
  ] as CapabilityPillar[],

  /**
   * Preserved 4 Real Personal Experience Milestones (explicitly kept intact per user instruction)
   */
  experienceHighlights: [
    {
      id: 'exp-langzhong',
      index: '01 / 04',
      year: '2021.05',
      location: { zh: '四川 · 閬中', en: 'Langzhong, Sichuan' },
      role: { zh: '編導組核心 · 前期調研與分鏡腳本', en: 'Directing Team · Research & Storyboarding' },
      title: { zh: '《閬中古城》文化紀錄片', en: 'Cultural Documentary: Ancient City of Langzhong' },
      subtitleEn: 'Ancient City of Langzhong',
      detail: { zh: '前期文化調研 × 分鏡腳本 × 學院優秀實習作品評選提名', en: 'Field cultural research × shot-by-shot storyboarding × College Outstanding Project Nomination' },
      highlights: [
        { zh: '深入古城文化脈絡完成前期選題調研與敘事結構設計，提煉地域人文視覺主題。', en: 'Conducted field cultural research and narrative structuring around Langzhong’s architectural heritage.' },
        { zh: '獨立撰寫完整分鏡腳本並協同攝製組推進現場拍攝落地，成片獲學院優秀實習作品提名。', en: 'Authored shot-by-shot storyboards and supported on-location production; nominated for Outstanding Internship Project.' },
      ],
      tags: ['Documentary', 'Storyboarding', 'Cultural Research', 'Award Nominee'],
    },
    {
      id: 'exp-bilibili-ai',
      index: '02 / 04',
      year: '2022.06 — 2024.12',
      location: { zh: '四川 · 成都', en: 'Chengdu, Sichuan' },
      role: { zh: '嗶哩嗶哩（Bilibili）· 內容運營與 AI 人機協同', en: 'Bilibili · Content Ops & AI Human-in-the-Loop' },
      title: { zh: 'AI 內容標註與人機協同工作流', en: 'AI Annotation & HITL Content Pipeline' },
      subtitleEn: 'AI Annotation & HITL Pipeline',
      detail: { zh: 'Bilibili 2.5 年 AI 標籤校對 × 數據監測看板 × <1h 選題提效範本', en: '2.5-yr Bilibili AI tag calibration × analytics dashboard × <1 hr topic prep SOP' },
      highlights: [
        { zh: '參與 AI 標註體系在運營側落地，完成模型輸出校對與人工復核，直接賦能內容推薦位策略迭代。', en: 'Operationalized AI annotation on the ops side, calibrating model outputs for recommendation strategy decisions.' },
        { zh: '搭建週度播放/互動/完播數據監測看板，並將資料檢索與初稿環節模板化，單篇選題籌備由數小時壓至 1 小時內。', en: 'Built weekly retention dashboards and templatized topic prep, reducing per-topic research from hours to under 1 hour.' },
      ],
      tags: ['Bilibili', 'AI Annotation', 'Data Dashboard', '<1h SOP'],
    },
    {
      id: 'exp-visual-matrix',
      index: '03 / 04',
      year: '2019 — 2021',
      location: { zh: '鄭州 · 成都', en: 'Zhengzhou & Chengdu' },
      role: { zh: '現場采編拍剪 × 影視編導教學輔導', en: 'Field Video Production × Film Directing Mentorship' },
      title: { zh: '文化現場影像與短視頻矩陣', en: 'Cultural Visual & Short-Form Matrix' },
      subtitleEn: 'Cultural Visual & Short-Form Matrix',
      detail: { zh: '成都那特文化獨立采編拍剪 × 鄭州 30+ 學員短片全流程輔導', en: 'Independent cultural promo shooting/editing at Nate Culture × 30+ film students mentored in Zhengzhou' },
      highlights: [
        { zh: '於成都那特文化獨立完成多支文化活動宣傳短視頻的現場拍攝、剪輯、字幕與社媒矩陣發佈。', en: 'Independently filmed, edited, and delivered multi-channel cultural promotional shorts at Chengdu Nate Culture.' },
        { zh: '於鄭州青蘋果藝術培訓機構協助主講教師輔導 30+ 學員完成短片籌備、拍攝與後期剪輯閉環。', en: 'Mentored 30+ students in Zhengzhou across full short-film pre-production, shooting, and post-production.' },
      ],
      tags: ['Premiere Pro', 'DSLR Filming', 'Mentorship 30+', 'Social Matrix'],
    },
    {
      id: 'exp-arttech-lab',
      index: '04 / 04',
      year: '2025 — 2027',
      location: { zh: '中國 · 香港', en: 'Hong Kong' },
      role: { zh: '嶺南大學（MScATB）· AI 影像與跨界實踐', en: 'Lingnan Univ. (MScATB) · GenAI & ArtTech Practice' },
      title: { zh: '生成式 AI 藝術科技視覺實驗', en: 'Generative ArtTech Visual Lab' },
      subtitleEn: 'Generative ArtTech Visual Lab',
      detail: { zh: '香港嶺南 MScATB 藝術科技商業跨界 × AI 輔助影像創作實驗', en: 'Lingnan MSc in ArtTech & Business × structured generative AI visual & storytelling experiments' },
      highlights: [
        { zh: '結合藝術科技與商業碩士課程，持續迭代生成式 AI 提示詞拆解、腳本初稿與影像素材輔助生產流程。', en: 'Integrating ArtTech & Business graduate frameworks with prompt-decomposed generative AI visual workflows.' },
        { zh: '堅持事實、審美與合規逐條人工校驗，把 AI 效率轉化為具備文化深度與落地價值的創意產出。', en: 'Pairing generative speed with rigorous human aesthetic and factual verification for exhibition-ready outputs.' },
      ],
      tags: ['Lingnan MScATB', 'Generative AI', 'ArtTech', 'Hong Kong'],
    },
  ] as ExperienceMilestone[],

  /**
   * 4 Curated Portfolio Projects (CV01 Selected Works Template):
   * - Projects 01–03: "2026 中國禮物 · 香港預選賽" Cultural Creative Gifting Case Studies
   * - Project 04: 《尋彩敦煌：壁畫修復跑酷》 Interactive ArtTech Museum Installation
   */
  portfolioProjects: [
    {
      id: 'harbour-gift-box',
      index: '01 / 04',
      coverImage: './works/work-01.jpg',
      titleZh: '維港禮盒 · 雙城光影',
      titleEn: 'Harbour Gift Box',
      categories: { zh: '中國禮物 · 桌燈 × 手辦展示櫃 · 紙雕光影禮盒', en: 'CHINA GIFTS · DESK LAMP × FIGURINE CABINET · PAPER-CARVING' },
      scope: { zh: '2026 中國禮物香港預選賽（文創類）', en: '2026 CHINA GIFTS HK PRELIMINARY' },
      period: '2026.06 — 2026.10',
      role: { zh: '文化策劃 · 結構功能設計 · 數位敘事包裝', en: 'Cultural Curation · Functional Product Design · Digital Story' },
      summary: {
        zh: '緊扣 2026「中國禮物」香港預選賽命題，打造「禮盒 × 暖光桌燈 × 收藏級手辦櫃」一盒三用結構：朱紅漆韻與嶺南窗格結合五層維港剪影，配備可拆式高透防塵壓克力面板、無極調光氛圍桌燈與磁吸手辦底座，讓文化禮盒長駐當代書桌。',
        en: 'Designed for 2026 China Gifts (HK Preliminary) as a 3-in-1 Gift Box × Ambient Desk Lamp × Collectible Figurine Display Cabinet: uniting vermilion lacquer, Lingnan lattice, and 5-layer Victoria Harbour silhouettes with a removable crystal-clear acrylic panel, stepless warm LED lighting, and a magnetic figurine riser.',
      },
      curatorialNote: {
        zh: '傳統文化禮盒常在拆封後淪為閒置廢棄紙箱。《維港禮盒 · 雙城光影》從香港年輕世代的潮玩收藏與桌面美學切入，將禮盒升級為永久留存的「光影桌燈 ＋ 防塵手辦展示櫃」：背部五層雷射雕刻維港與嶺南窗格剪影內置 2700K–4000K 觸控調光模組，日間作高透防塵手辦陳列台，夜間一鍵點亮成為柔和案頭桌燈；搭配內置 NFC 雙語故事卡，令「講好中國故事」融入每日桌面陪伴。',
        en: 'Conventional gift boxes are discarded right after unboxing. Harbour Gift Box solves this by uniting cultural heritage with contemporary desk culture—transforming permanently into an Ambient Desk Lamp & Dustproof Figurine Display Cabinet. Five laser-cut Victoria Harbour & Lingnan lattice layers form a glowing theatrical backdrop behind a magnetic art-toy pedestal and crystal-clear sliding acrylic shield, complete with touch-dimming LEDs (2700K–4000K) and an NFC bilingual story card.',
      },
      specs: [
        { label: { zh: '一盒三用', en: '3-IN-1 SYSTEM' }, value: { zh: '文化禮盒 × 觸控暖光桌燈 × 防塵手辦櫃', en: 'Gift Box × Touch Desk Lamp × Figurine Showcase' } },
        { label: { zh: '光學桌燈', en: 'LAMP SPEC' }, value: { zh: '2700K–4000K 無極觸控調光 · USB-C 供電', en: '2700K–4000K Stepless Dimming · USB-C' } },
        { label: { zh: '手辦陳列', en: 'DISPLAY BAY' }, value: { zh: '磁吸可調底座 · 高透防塵壓克力推拉面板', en: 'Magnetic Riser Plinth · Dustproof Acrylic Shield' } },
        { label: { zh: '尺寸規格', en: 'DIMENSIONS' }, value: { zh: '240 × 175 × 155 mm（適配 10–13cm 盲盒/手辦）', en: '240 × 175 × 155 mm (Fits 10–13cm Art Toys)' } },
      ],
      spreads: [
        {
          index: '01 / 04',
          caption: { zh: '封面視覺 · 維港與嶺南光影禮盒實物概念表現', en: 'Cover Visual · Harbour & Lingnan Luminous Gift Box Concept' },
          kind: 'hero-image',
          image: './works/work-01.jpg',
          imageAlt: { zh: '維港禮盒雙城光影產品主視覺', en: 'Harbour Gift Box product photography' },
        },
        {
          index: '02 / 04',
          caption: { zh: '工業三視圖 · 正視（手辦展示櫃狀態）／側視（桌燈透光與觸控埠）／俯視（五層剪影槽與磁吸台結構）', en: 'Orthographic 3-View Sheet · Front (Figurine Cabinet) / Side (Desk Lamp Glow & Dimmer) / Top (5-Layer Cutaway)' },
          kind: 'diagram-image',
          image: './works/work-01-3view.jpg',
          imageAlt: { zh: '維港禮盒正視圖、側視圖、俯視圖三視圖工業設計圖', en: 'Harbour Gift Box Front, Side and Top Orthographic Three-View Sheet' },
          boardEyebrow: { zh: '02 / ORTHOGRAPHIC 3-VIEW BLUEPRINT · LAMP × FIGURINE CABINET', en: '02 / ORTHOGRAPHIC 3-VIEW BLUEPRINT · LAMP × FIGURINE CABINET' },
          boardTitle: { zh: '三視圖結構解構：兼顧暖光桌燈光學與防塵手辦陳列空間', en: '3-View Structural Architecture: Dual-Mode Ambient Lamp & Display Case' },
          boardSummary: {
            zh: '正視圖展現高透防塵壓克力前窗與磁吸手辦舞台（適配 10–13cm 盲盒／潮玩手辦）；側視圖標示嶺南花窗透光縫、黃銅觸控無極調光鍵與 USB-C 接口；俯視剖面清晰呈現後部五層維港紙雕光影槽與前部獨立展陳區。',
            en: 'Front view highlights the crystal-clear dustproof acrylic bay with a magnetic riser plinth (fitting 10–13cm collectibles); side elevation details the Lingnan lattice light slits, brass touch dimmer, and USB-C port; top cutaway maps the rear 5-layer skyline shadow slots separated cleanly from the front display stage.',
          },
        },
        {
          index: '03 / 04',
          caption: { zh: '雙重常駐功能與色彩工藝 · 暖光桌燈模式、手辦展示櫃模組與東方三原色規範', en: 'Dual Functional Modes & Chromatics · Desk Lamp, Figurine Showcase & Color System' },
          kind: 'editorial-board',
          boardEyebrow: { zh: '03 / DUAL-FUNCTION ENGINEERING & CHROMATICS', en: '03 / DUAL-FUNCTION ENGINEERING & CHROMATICS' },
          boardTitle: { zh: '拆禮即留存：一鍵切換案頭氛圍桌燈與個人手辦微劇場', en: 'Zero-Waste Permanence: Instant Desk Lamp & Personal Figurine Micro-Stage' },
          swatches: [
            { name: { zh: '故宮朱紅', en: 'Vermilion Lacquer' }, hex: '#9E1F24', note: { zh: '主盒漆面與紅帆點睛', en: 'Primary lacquer & junk sail' } },
            { name: { zh: '松煙墨黑', en: 'Obsidian Ink' }, hex: '#141416', note: { zh: '精雕天際線剪影層與外框', en: 'Laser-cut skyline & frame' } },
            { name: { zh: '維港鎏金', en: 'Harbour Brass' }, hex: '#D4AF37', note: { zh: '觸控調光鍵、磁吸底座與暖光', en: 'Touch dimmer, riser & 2700K glow' } },
            { name: { zh: '高透光白', en: 'Optical Acrylic' }, hex: '#F5F3EF', note: { zh: '防塵推拉面板與柔光漫射板', en: 'Dustproof shield & light diffuser' } },
          ],
          blocks: [
            {
              kicker: { zh: 'FUNCTION 01 · DESK LAMP', en: 'FUNCTION 01 · DESK LAMP' },
              heading: { zh: '氛圍桌燈功能（雙色溫無極調光）', en: 'Ambient Desk Lamp (Stepless Dimming)' },
              body: { zh: '頂部柔光燈帶與背部剪影背光雙通道聯動，輕觸側面黃銅鍵即可在 2700K 暖夜燈與 4000K 閱讀陳列光間平滑切換，透過嶺南窗格投射細膩光影。', en: 'Dual-zone overhead & backlight LEDs shift smoothly from 2700K warm night-lamp to 4000K gallery spotlight via the flush brass touch button.' },
            },
            {
              kicker: { zh: 'FUNCTION 02 · FIGURINE CABINET', en: 'FUNCTION 02 · FIGURINE CABINET' },
              heading: { zh: '手辦展示櫃功能（防塵 × 磁吸劇院）', en: 'Figurine Display Cabinet (Dustproof Stage)' },
              body: { zh: '取下內置禮品托襯後即變身獨立防塵手辦櫃：配備 92% 透光率推拉壓克力前門與磁吸黃銅展台，可自由擺放盲盒、潮玩手辦或文創微縮擺件，並支援上下模組化堆疊展示。', en: 'Removing the gift tray reveals a sealed showcase with 92%-clarity sliding acrylic shield and magnetic brass plinth—stackable vertically for art-toy collections.' },
            },
            {
              kicker: { zh: 'DIGITAL EXTENSION', en: 'DIGITAL EXTENSION' },
              heading: { zh: '五層維港背景槽 × NFC 雙語記憶卡', en: 'Swappable Skyline Backdrop × NFC Card' },
              body: { zh: '後部五層紙雕背景槽可自由抽換中銀大廈、IFC 與嶺南窗格景深片，搭配手機輕貼即播的 NFC 雙語香港人文影像明信片。', en: 'Modular rear slots hold swappable Hong Kong skyline & Lingnan shadow plates, paired with a tap-to-watch NFC bilingual cultural film card.' },
            },
          ],
        },
        {
          index: '04 / 04',
          caption: { zh: '商業落地與場景 · 潮玩經濟聯名、文化禮贈與大灣區量產可行性', en: 'Commercial Landing · Art-Toy Collabs, Cultural Gifting & GBA Production' },
          kind: 'editorial-board',
          boardEyebrow: { zh: '04 / COMMERCIAL LANDING & SCALABILITY', en: '04 / COMMERCIAL LANDING & SCALABILITY' },
          boardTitle: { zh: '精準切中 Z 世代「桌面美學 × 手辦收納」剛需的高復購中國禮物', en: 'High-Utility China Gift Aligned with Gen-Z Desk & Collectible Culture' },
          blocks: [
            {
              kicker: { zh: 'SCENARIO A', en: 'SCENARIO A' },
              heading: { zh: '潮玩手辦聯名 × 香港文化伴手禮', en: 'Art-Toy Collaborations & Cultural Retail' },
              body: { zh: '天然適配泡泡瑪特等潮玩 IP 或高校限定公仔聯名：單盒即可裝入禮品／限定手辦，開盒直接化身專屬打光展示櫃，大幅提升禮盒留存率與社交媒體開箱分享欲。', en: 'Built for designer-toy IP or university mascot editions—the gift packaging itself becomes the lit display stage, maximizing unboxing shareability.' },
            },
            {
              kicker: { zh: 'SCENARIO B', en: 'SCENARIO B' },
              heading: { zh: '高校國際交流與文化機構典藏禮贈', en: 'Institutional & Diplomatic Gifting' },
              body: { zh: '支持外框雷雕專屬機構徽標，附帶可替換茶禮／香薰內托；實用桌燈屬性確保受禮者長期擺放於辦公桌與書房。', en: 'Supports custom laser-etched institution crests and swappable tea/aroma trays; practical lamp utility keeps the gift permanently on recipients’ desks.' },
            },
            {
              kicker: { zh: 'MANUFACTURING', en: 'MANUFACTURING' },
              heading: { zh: '大灣區紙藝、壓克力與光電一站式量產', en: 'Turnkey Greater Bay Area Production' },
              body: { zh: '精密壓克力模切、漆藝特種盒體與 USB-C 觸控調光燈板均依託珠三角成熟光電供應鏈，支援多盒堆疊擴展組件銷售。', en: 'Leverages mature Pearl River Delta acrylic, packaging, and USB-C lighting suppliers with stackable multi-unit expansion potential.' },
            },
          ],
        },
      ],
    },
    {
      id: 'shu-minimalist-teaware',
      index: '02 / 04',
      coverImage: './works/work-02-shu-bamboo.jpg',
      titleZh: '蜀境茶器 · 竹影玄銅',
      titleEn: 'Shu Minimalist Tea Set',
      categories: { zh: '中國禮物 · 蜀文化極簡茶具 · 竹／熊貓／三星堆', en: 'CHINA GIFTS · MODERN MINIMALIST TEAWARE · SICHUAN SHU' },
      scope: { zh: '2026 中國禮物香港預選賽（器物美學）', en: '2026 CHINA GIFTS HK · OBJECT DESIGN' },
      period: '2026.07 — 2026.10',
      role: { zh: '文化轉譯 · 器物概念企劃 · 雙語視覺敘事', en: 'Cultural Translation · Teaware Concept · Bilingual Direction' },
      summary: {
        zh: '以當代極簡設計語言重譯四川古蜀文脈：將竹節線條化為茶盤與壺把結構、以黑白雙釉瓷器與極簡幾何瓷寵致敬熊貓意象，並萃取三星堆青銅神樹曲弧與縱目幾何暗紋鑄入玄銅茶濾座，打造零符號堆砌的當代中國茶禮。',
        en: 'Reimagining Sichuan Shu heritage through contemporary industrial minimalism: precision-milled bamboo tray & node-curved handle, monochrome black-and-white matte porcelain paired with a geometric ceramic panda tea pet, and oxidized bronze tea-strainer geometry distilled from Sanxingdui’s Sacred Tree and bronze reliefs.',
      },
      curatorialNote: {
        zh: '四川文化常被過度卡通化或陷入繁複紋飾。《蜀境茶器 · 竹影玄銅》以「去繁存神、現代極簡」為策展原則，精準提煉蜀地三大文化原型——竹的清雅結構、熊貓的黑白留白與三星堆青銅的神秘幾何秩序——以建築比例整合於一壺兩杯一盤一茶寵之中，讓三千年古蜀文明以安靜、克制、國際化的設計語言走進香港與全球當代茶席。',
        en: 'Sichuan heritage is often reduced to literal tourist clichés. Shu Minimalist Tea Set applies strict contemporary restraint to three iconic Shu motifs—the linear poise of Sichuan bamboo, the monochrome serenity of the giant panda, and the sculptural bronze geometry of Sanxingdui—uniting teapot, tasting cups, slatted dry-brew tray, and abstract tea pet into a quiet museum-grade gift for Hong Kong and international living spaces.',
      },
      specs: [
        { label: { zh: '蜀文化原型', en: 'SHU MOTIFS' }, value: { zh: '蜀竹結構 · 熊貓黑白留白 · 三星堆青銅幾何', en: 'Sichuan Bamboo · Panda Monochrome · Sanxingdui Bronze' } },
        { label: { zh: '核心材質', en: 'MATERIALS' }, value: { zh: '啞光黑白素瓷 · 蜀地原竹 · 氧化青銅金屬', en: 'Matte Monochrome Porcelain · Bamboo · Patina Bronze' } },
        { label: { zh: '套裝配置', en: 'SET INCLUDES' }, value: { zh: '150ml 壺 ×1 · 品茗杯 ×2 · 竹茶盤 · 神樹濾座 · 極簡熊貓茶寵', en: '150ml Teapot · 2 Cups · Bamboo Tray · Bronze Stand · Tea Pet' } },
        { label: { zh: '美學風格', en: 'AESTHETIC' }, value: { zh: '現代極簡工業設計 · 去符號化東方器物', en: 'Contemporary Minimalism · De-cliché Eastern Craft' } },
      ],
      spreads: [
        {
          index: '01 / 04',
          caption: { zh: '主視覺呈現 · 蜀竹茶盤、黑白極簡瓷器、極簡熊貓茶寵與三星堆玄銅茶濾座', en: 'Hero Visual · Bamboo Tray, Monochrome Teaware, Minimalist Panda Pet & Sanxingdui Bronze Stand' },
          kind: 'hero-image',
          image: './works/work-02-shu-bamboo.jpg',
          imageAlt: { zh: '蜀境茶器竹影玄銅四川極簡茶具主視覺', en: 'Shu Minimalist Tea Set product photography' },
        },
        {
          index: '02 / 04',
          caption: { zh: '三大蜀文化元素的極簡轉譯 · 告別具象堆砌，保留器物神韻與色彩秩序', en: 'Minimalist Translation · Distilling Bamboo, Panda & Sanxingdui into Pure Form' },
          kind: 'editorial-board',
          boardEyebrow: { zh: '02 / THREE SHU SYMBOLS IN MODERN MINIMALISM', en: '02 / THREE SHU SYMBOLS IN MODERN MINIMALISM' },
          boardTitle: { zh: '竹為骨、熊貓為色、三星堆為魂：克制而具辨識度的古蜀設計系統', en: 'Bamboo as Structure, Panda as Palette, Sanxingdui as Sculptural Soul' },
          swatches: [
            { name: { zh: '雪釉瓷白', en: 'Snow Porcelain' }, hex: '#F4F1EA', note: { zh: '熊貓白毛意象 · 壺身與杯體', en: 'Panda monochrome white body' } },
            { name: { zh: '玄墨啞黑', en: 'Obsidian Matte' }, hex: '#1C1D20', note: { zh: '熊貓墨色留白 · 壺蓋與底足', en: 'Contrast matte black accents' } },
            { name: { zh: '三星青銅', en: 'Sanxingdui Patina' }, hex: '#4A5D54', note: { zh: '青銅神樹濾座與縱目微暗紋', en: 'Oxidized bronze infuser & relief' } },
            { name: { zh: '蜀地原竹', en: 'Sichuan Bamboo' }, hex: '#C8A97E', note: { zh: '格柵茶盤、壺把與茶則', en: 'Slatted dry tray & node handle' } },
          ],
          blocks: [
            {
              kicker: { zh: 'MOTIF 01 · BAMBOO', en: 'MOTIF 01 · BAMBOO' },
              heading: { zh: '竹子：極簡線性茶盤與竹節壺把', en: 'Bamboo: Slatted Dry Tray & Node Handle' },
              body: { zh: '以四川天然原竹 CNC 精密格柵構成極薄乾泡茶盤，壺把與茶則僅保留一處微收竹節折線，兼具防滑隔熱與建築秩序感。', en: 'Precision-milled Sichuan bamboo slats form a slim dry-brewing tray, while a single subtle bamboo-node contour shapes the anti-scald handle.' },
            },
            {
              kicker: { zh: 'MOTIF 02 · PANDA', en: 'MOTIF 02 · PANDA' },
              heading: { zh: '熊貓：黑白幾何瓷釉 × 抽象鵝卵石茶寵', en: 'Panda: Monochrome Glaze × Pebble Tea Pet' },
              body: { zh: '捨棄低幼卡通造型，以雪白素瓷配啞黑圈足演繹熊貓黑白極簡美學；茶盤一角靜置一枚圓潤幾何黑白瓷熊貓茶寵，添一分含蓄靈氣。', en: 'Replaces cute clichés with stark matte white-and-obsidian ceramic proportions, accented by one smooth geometric monochrome panda pebble tea pet.' },
            },
            {
              kicker: { zh: 'MOTIF 03 · SANXINGDUI', en: 'MOTIF 03 · SANXINGDUI' },
              heading: { zh: '三星堆：神樹弧線濾架 × 縱目微浮雕', en: 'Sanxingdui: Sacred Tree Stand × Subtle Relief' },
              body: { zh: '將青銅神樹優雅弧線轉化為氧化青銅茶濾支架，並於壺蓋邊緣極細微凹刻三星堆縱目幾何紋線，遠觀極簡、近賞見古蜀密碼。', en: 'Abstracts the Bronze Sacred Tree arc into an oxidized patina tea strainer stand, with an ultra-fine geometric Sanxingdui line recessed along the lid rim.' },
            },
          ],
        },
        {
          index: '03 / 04',
          caption: { zh: '人機工學與儀式感 · 一人獨酌至雙人對飲的現代茶席動線', en: 'Ergonomics & Ritual · Streamlined Brewing for Contemporary Spaces' },
          kind: 'editorial-board',
          boardEyebrow: { zh: '03 / ERGONOMIC DETAIL & DIGITAL STORYTELLING', en: '03 / ERGONOMIC DETAIL & DIGITAL STORYTELLING' },
          boardTitle: { zh: '為香港與都會書桌打造的 3 分鐘極簡川茶儀式', en: 'A 3-Minute Minimalist Sichuan Tea Ritual Crafted for Urban Desks' },
          blocks: [
            {
              kicker: { zh: 'ERGONOMICS', en: 'ERGONOMICS' },
              heading: { zh: '150ml 單手精準斷水壺型', en: '150ml Clean-Pour Teapot' },
              body: { zh: '壺嘴採銳角斷水設計並內置 360° 微孔濾膽，無需繁複公道杯即可單手俐落出湯，降低當代年輕人與國際用戶的功夫茶門檻。', en: 'Sharp drip-free spout and built-in micro-mesh filter allow effortless single-hand pouring without bulky auxiliary tools.' },
            },
            {
              kicker: { zh: 'PACKAGING', en: 'PACKAGING' },
              heading: { zh: '零浪費原竹結構收納盒', en: 'Zero-Waste Modular Bamboo Case' },
              body: { zh: '外箱以原竹榫卯與壓紋棉紙腰封組成，開盒後底盒與格柵蓋板即拼合成完整茶席托盤，兼顧航空攜帶抗震保護與長期使用。', en: 'Bamboo joinery box and blind-embossed cotton band convert straight into the brewing tray—shock-safe for travel with zero disposable foam.' },
            },
            {
              kicker: { zh: 'DIGITAL LAYER', en: 'DIGITAL LAYER' },
              heading: { zh: '雙語蜀文化器物圖鑑卡（QR）', en: 'Bilingual Shu Heritage QR Card' },
              body: { zh: '隨盒附帶極簡無塗層棉紙圖鑑卡，掃碼可觀看中英日三語微短片，串聯三星堆青銅工藝、四川竹藝與當代成都慢生活美學。', en: 'Uncoated cotton card unlocks a trilingual (ZH/EN/JP) micro-film connecting Sanxingdui bronze art, bamboo craft, and modern Chengdu tea culture.' },
            },
          ],
        },
        {
          index: '04 / 04',
          caption: { zh: '量產工藝與商業落地 · 面向中國禮物香港賽道與高端文創零售', en: 'Production & Retail · Engineered for China Gifts HK & Museum Boutiques' },
          kind: 'editorial-board',
          boardEyebrow: { zh: '04 / MANUFACTURING & MARKET VIABILITY', en: '04 / MANUFACTURING & MARKET VIABILITY' },
          boardTitle: { zh: '川港文化聯動：具備高辨識度與成熟量產鏈的當代中國禮物', en: 'Sichuan–Hong Kong Cultural Bridge Built on Proven Craft Supply Chains' },
          blocks: [
            {
              kicker: { zh: 'SUPPLY CHAIN', en: 'SUPPLY CHAIN' },
              heading: { zh: '成熟複合材質工藝整合', en: 'Integrated Craft Supply Chain' },
              body: { zh: '高溫啞光素瓷（德化／景德鎮）、CNC 原竹格柵（川西竹產區）與食品級 PVD 仿古青銅配件均已驗證可小批量精工量產。', en: 'Combines high-fired matte porcelain, Sichuan CNC bamboo craftsmanship, and food-safe PVD bronze hardware ready for boutique batch runs.' },
            },
            {
              kicker: { zh: 'RETAIL POSITIONING', en: 'RETAIL POSITIONING' },
              heading: { zh: '適配美術館商店與國際商務伴手禮', en: 'Museum Shops & Diplomatic Gifting' },
              body: { zh: '極簡黑白竹銅配色天然契合 M+、香港故宮文化博物館及三星堆博物館文創聯名調性，兼具文化自豪感與現代居家實用品味。', en: 'Restrained monochrome-bamboo-bronze palette fits M+, HK Palace Museum, and Sanxingdui Museum co-branded collections effortlessly.' },
            },
          ],
        },
      ],
    },
    {
      id: 'chinese-chromatics',
      index: '03 / 04',
      coverImage: './works/work-03.jpg',
      titleZh: '華夏色譜 · 礦彩印記',
      titleEn: 'Chinese Chromatics',
      categories: { zh: '中國禮物 · 傳統色礦物香薰 · 材質圖鑑禮盒', en: 'CHINA GIFTS · MINERAL PIGMENT DIFFUSER · MATERIAL ANTHOLOGY' },
      scope: { zh: '2026 中國禮物香港預選賽（生活美學）', en: '2026 CHINA GIFTS HK · LIFESTYLE DESIGN' },
      period: '2026.08 — 2026.10',
      role: { zh: '色彩研究 · 文創產品策劃 · 視覺圖鑑設計', en: 'Color Research · Product Curation · Editorial Anthology' },
      summary: {
        zh: '從中國傳統書畫與石窟壁畫礦物顏料汲取靈感：將朱砂、石青、雌黃與青瓷四種東方礦彩轉譯為雕塑感多孔陶石無火香薰，搭配凸版壓印中英色彩文獻圖鑑卡，讓「中國色」成為日常可嗅、可觸的美術館禮贈。',
        en: 'Inspired by traditional Chinese painting and cave-mural mineral pigments: translating Cinnabar, Azurite, Orpiment, and Celadon into four sculptural porous ceramic aroma diffuser stones paired with letterpress bilingual chromatic lineage cards.',
      },
      curatorialNote: {
        zh: '傳統中國色彩承載著跨越千年的礦石工藝與詩意命名，卻常停留在古畫與文獻之中。《華夏色譜 · 礦彩印記》以極簡瑞士格柵石灰岩托盤承載四枚手作礦物色陶石擴香器——將視覺（礦物色相）、觸覺（粗礪原礦顆粒）與嗅覺（東方木質與草本複方精油）三感合一，使送禮成為一次微縮的中華色彩策展。',
        en: 'Traditional Chinese colors embody millennia of mineral alchemy and poetic naming, yet rarely leave museum archives. Chinese Chromatics places four hand-tinted porous stoneware diffuser sculptures onto a Swiss-grid pale limestone tray—uniting sight (authentic mineral hues), touch (raw stone grain), and scent (botanical woody essential oils) into a miniature curatorial exhibition for everyday desks.',
      },
      specs: [
        { label: { zh: '核心色譜', en: 'PIGMENTS' }, value: { zh: '朱砂 · 石青 · 雌黃 · 青瓷', en: 'Cinnabar · Azurite · Orpiment · Celadon' } },
        { label: { zh: '材質工藝', en: 'MATERIALS' }, value: { zh: '微孔礦彩陶石 · 暖石灰岩盤 · 陽極鋁框', en: 'Porous Ceramic · Limestone Tray · Anodized Al' } },
        { label: { zh: '嗅覺系統', en: 'SCENT' }, value: { zh: '柏木 / 青松 / 琥珀 / 白茶 四款原創香調', en: 'Cypress / Pine / Amber / White Tea Oils' } },
        { label: { zh: '印刷附件', en: 'PRINT' }, value: { zh: '中英雙語凸版壓印礦彩文獻圖鑑卡', en: 'Letterpress Bilingual Pigment Lineage Cards' } },
      ],
      spreads: [
        {
          index: '01 / 04',
          caption: { zh: '主視覺呈現 · 四色礦物雕塑擴香石與石灰岩格柵陳列盤', en: 'Hero Visual · Four Mineral Diffuser Sculptures on Limestone Grid Tray' },
          kind: 'hero-image',
          image: './works/work-03.jpg',
          imageAlt: { zh: '華夏色譜礦彩印記文創香薰禮盒', en: 'Chinese Chromatics mineral pigment diffuser set' },
        },
        {
          index: '02 / 04',
          caption: { zh: '東方礦彩色譜與嗅覺聯覺 · 視覺、歷史典故與香氣一一對應', en: 'Chromatic Synesthesia · Mapping Four Mineral Hues to Scent & History' },
          kind: 'editorial-board',
          boardEyebrow: { zh: '02 / MINERAL PIGMENT × SCENT MAPPING', en: '02 / MINERAL PIGMENT × SCENT MAPPING' },
          boardTitle: { zh: '四種中華礦石原色，對應四段東方感官敘事', en: 'Four Ancestral Mineral Pigments Translated into Sensory Narratives' },
          swatches: [
            { name: { zh: '朱砂 Cinnabar', en: 'Cinnabar 朱砂' }, hex: '#B83B2A', note: { zh: '香調：崖柏 × 暖雪松（辟邪祥瑞）', en: 'Cypress × Warm Cedarwood' } },
            { name: { zh: '石青 Azurite', en: 'Azurite 石青' }, hex: '#2B5B84', note: { zh: '香調：冷杉 × 溪澗青苔（千里江山）', en: 'Alpine Fir × Stream Moss' } },
            { name: { zh: '雌黃 Orpiment', en: 'Orpiment 雌黃' }, hex: '#D99B26', note: { zh: '香調：佛手柑 × 樹脂琥珀（描金典籍）', en: 'Bergamot × Golden Amber' } },
            { name: { zh: '青瓷 Celadon', en: 'Celadon 青瓷' }, hex: '#7C9A8E', note: { zh: '香調：雨前白茶 × 淡竹葉（宋韻留白）', en: 'White Tea × Bamboo Leaf' } },
          ],
          blocks: [
            {
              kicker: { zh: 'TACTILE SURFACE', en: 'TACTILE SURFACE' },
              heading: { zh: '1180°C 素燒微孔礦石肌理', en: '1180°C Bisque-Fired Porous Grain' },
              body: { zh: '保留未施釉天然粗陶微孔結構，滴入 3–5 滴精油即可緩釋留香 72 小時，無需明火與插電，適配辦公與航空攜帶。', en: 'Unglazed stoneware micro-pores hold 3–5 drops of oil for 72-hour flame-free diffusion—ideal for offices and travel gifting.' },
            },
            {
              kicker: { zh: 'PRINT ANTHOLOGY', en: 'PRINT ANTHOLOGY' },
              heading: { zh: '凸版壓印雙語色卡冊', en: 'Letterpress Bilingual Color Cards' },
              body: { zh: '每枚色石附帶獨立編碼圖鑑卡，標註礦石化學成分、古代入畫典故與中英詩意譯名，強化收藏與分享屬性。', en: 'Numbered anthology cards detail mineral origins, classical painting citations, and poetic bilingual translations.' },
            },
          ],
        },
        {
          index: '03 / 04',
          caption: { zh: '空間適配與聯動價值 · 與《尋彩敦煌》形成「線上交互 × 線下衍生」文創閉環', en: 'Ecosystem Synergy · Bridging Exhibition IP with Collectible Merch' },
          kind: 'editorial-board',
          boardEyebrow: { zh: '03 / CROSS-MEDIA IP SYNERGY', en: '03 / CROSS-MEDIA IP SYNERGY' },
          boardTitle: { zh: '從展廳互動到案頭收藏：打通文化體驗與文創零售閉環', en: 'From Gallery Experience to Desk Collectible: Closing the ArtTech Retail Loop' },
          blocks: [
            {
              kicker: { zh: 'EXHIBITION MERCH', en: 'EXHIBITION MERCH' },
              heading: { zh: '與《尋彩敦煌》共享三大礦物色語言', en: 'Shared Mineral Palette with Chroma Dunhuang' },
              body: { zh: '觀眾在線下展廳體驗朱砂／石青／雌黃壁畫修復後，可直接在美術館商店購入同源礦彩香薰禮盒，實現體驗變現。', en: 'Visitors who restore Cinnabar, Azurite, and Orpiment murals in the gallery can collect the matching diffuser set at the museum shop.' },
            },
            {
              kicker: { zh: 'HONG KONG POSITIONING', en: 'HONG KONG POSITIONING' },
              heading: { zh: '極簡建築美學直擊國際買手審美', en: 'Minimalist Form for Global Buyers' },
              body: { zh: '去繁複雕花、以瑞士網格比例呈現東方礦石質感，契合 M+、香港故宮與機場免稅高端文創選品標準。', en: 'Strips away ornate clichés in favor of Swiss grid restraint—aligned with M+, HK Palace Museum, and airport boutique standards.' },
            },
          ],
        },
        {
          index: '04 / 04',
          caption: { zh: '包裝結構與規格 · 抗震內襯與多檔位 SKU 配置策略', en: 'Packaging & SKU Strategy · Single-Stone Entry to Complete Box' },
          kind: 'editorial-board',
          boardEyebrow: { zh: '04 / SKU ARCHITECTURE', en: '04 / SKU ARCHITECTURE' },
          boardTitle: { zh: '輕量單石盲盒 × 典藏四色全套，覆蓋多層級禮贈預算', en: 'Single-Pigment Entry SKU × Full Collector Set Across Gifting Tiers' },
          blocks: [
            {
              kicker: { zh: 'ENTRY SKU', en: 'ENTRY SKU' },
              heading: { zh: '單色礦彩體驗盒（HK$ 198）', en: 'Single-Pigment Edition (HK$ 198)' },
              body: { zh: '單枚雕塑香石 ＋ 5ml 對應精油 ＋ 單張色譜卡，降低年輕群體與展廳觀眾初購門檻。', en: '1 diffuser stone + 5ml matched oil + 1 lineage card for accessible impulse and youth cultural gifting.' },
            },
            {
              kicker: { zh: 'COLLECTOR SKU', en: 'COLLECTOR SKU' },
              heading: { zh: '四色全套典藏禮盒（HK$ 680）', en: 'Complete 4-Pigment Collector Set (HK$ 680)' },
              body: { zh: '完整收錄四色陶石、石灰岩格柵盤、四支試香瓶與精裝圖鑑冊，面向節慶與商務文化禮贈。', en: 'All four ceramic stones, limestone tray, four oils, and bound chromatic booklet for executive and festive gifting.' },
            },
          ],
        },
      ],
    },
    {
      id: 'chroma-dunhuang',
      index: '04 / 04',
      coverImage: './works/work-04.jpg',
      titleZh: '尋彩敦煌：壁畫修復跑酷',
      titleEn: 'Chroma Dunhuang: Mural Restoration Parkour',
      categories: { zh: '體感交互藝術裝置 · UNITY / 團結引擎 · MEDIAPIPE', en: 'INTERACTIVE ARTTECH INSTALLATION · UNITY · MEDIAPIPE' },
      scope: { zh: '可落地展廳藝術科技項目 · 90s 單局體驗', en: 'EXHIBITION-READY ARTTECH INSTALLATION · 90S SESSION' },
      period: '2026',
      role: { zh: '交互架構策劃 · 玩法規則重構 · 展廳落地設計', en: 'Interaction Architecture · Procedural Rhetoric · Exhibition Production' },
      summary: {
        zh: '從小組項目《霓虹天際線》迭代延伸的可落地展廳體感裝置：將三色礦物顏料（朱砂／石青／雌黃）重構為色覺無障礙跑酷規則，結合 MediaPipe 零穿戴體感、實體凹凸拍打台、投影 Mapping 與動態 Shader 實時壁畫「上色」，90 秒終局生成專屬數字修復長卷掃碼帶走。',
        en: 'An exhibition-ready interactive museum installation evolved from “Neon Skyline”: reframing three Dunhuang mineral pigments (Cinnabar / Azurite / Orpiment) into color-accessible parkour mechanics powered by wear-free MediaPipe tracking, tactile geometric smash pads, cave projection mapping, real-time restoration shaders, and a personalized takeaway digital mural scroll.',
      },
      curatorialNote: {
        zh: '傳統文化展覽常面臨「觀眾走馬看花、互動門檻過高、看展後缺乏留存」三大挑戰。《尋彩敦煌：壁畫修復跑酷》以「身體即畫筆、跑酷即修復」為核心程序修辭（Procedural Rhetoric），把氧化褪色的敦煌飛天洞窟轉化為 90 秒高心流體感劇場：無需穿戴任何感測器，觀眾站上感應區即可透過左右橫移、起跳與拍打實體三色凹凸幾何鍵，將灰暗壁畫逐段實時還原為礦石原色，並於終局掃碼帶走由個人採集比例生成的獨一無二數字壁畫長卷。',
        en: 'Heritage exhibitions often suffer from passive viewing, high hardware friction, and zero post-visit retention. Chroma Dunhuang turns the visitor’s body into a living restoration brush across a 90-second rhythmic theater: with zero wearables, a wide-angle MediaPipe camera tracks lane shifts and jumps while three glowing embossed geometric pads trigger instant mineral-pigment switches—driving real-time GLSL shaders that restore oxidized grey murals into vibrant mineral color, culminating in a personalized QR takeaway digital scroll.',
      },
      specs: [
        { label: { zh: '核心引擎', en: 'ENGINE' }, value: { zh: 'Unity / 團結引擎（14 段滑動視窗 + Preset Chunks）', en: 'Unity / Tuanjie (14-Segment Sliding Window + Preset Chunks)' } },
        { label: { zh: '感測輸入', en: 'INPUT LAYER' }, value: { zh: 'MediaPipe 輕量廣角體感 ＋ 實體三色凹凸拍打台', en: 'Wear-free MediaPipe Camera + 3 Tactile Embossed Pads' } },
        { label: { zh: '無障礙映射', en: 'ACCESSIBILITY' }, value: { zh: '▲ 朱砂破障 · ≈ 石青躍升 · ✦ 雌黃聚金', en: '▲ Cinnabar Smash · ≈ Azurite Leap · ✦ Orpiment Magnet' } },
        { label: { zh: '展廳轉化', en: 'OUTPUT' }, value: { zh: '投影 Mapping ＋ 動態著色器 ＋ 90s 掃碼長卷', en: 'Cave Projection Mapping + Real-Time Shader + QR Scroll' } },
      ],
      spreads: [
        {
          index: '01 / 04',
          caption: { zh: '展廳空間意象 · 沉浸式敦煌洞窟投影 Mapping 與實體三色拍打控制台', en: 'Exhibition Visualization · Wrap-Around Cave Projection & Tactile 3-Pad Console' },
          kind: 'hero-image',
          image: './works/work-04.jpg',
          imageAlt: { zh: '尋彩敦煌壁畫修復跑酷美術館展廳交互裝置效果圖', en: 'Chroma Dunhuang interactive exhibition installation' },
        },
        {
          index: '02 / 04',
          caption: { zh: '核心系統藍圖 · 《尋彩敦煌：壁畫修復跑酷》四層展廳交互架構圖（原始設計圖）', en: 'System Blueprint · 4-Layer Exhibition Interaction Architecture Diagram' },
          kind: 'diagram-image',
          image: './works/dunhuang-architecture.jpg',
          imageAlt: { zh: '圖 2 尋彩敦煌壁畫修復跑酷展廳交互架構草圖', en: 'Chroma Dunhuang Exhibition Architecture Diagram' },
          boardEyebrow: { zh: '02 / END-TO-END EXHIBITION ARCHITECTURE', en: '02 / END-TO-END EXHIBITION ARCHITECTURE' },
          boardTitle: { zh: '感知輸入 → 核心玩法重構 → 大屏實時復原 → 掃碼傳播留存', en: 'Zero-Friction Input → Procedural Core → Live Shader Restoration → Viral Takeaway' },
          boardSummary: {
            zh: '從原小組項目《霓虹天際線》的 14 段滑動視窗引擎迭代而來，完整打通「線下 0 秒上手、90 秒節奏心流、離場掃碼帶走數字修復長卷」的全閉環文化活化落地方案。',
            en: 'Iterated directly from the 14-segment sliding-window core of “Neon Skyline” into a turnkey museum architecture bridging zero-friction onboarding, rhythmic flow, and post-visit QR sharing.',
          },
        },
        {
          index: '03 / 04',
          caption: { zh: '玩法重構與無障礙設計 · 三色礦物顏料機制、漸進式引導與可達性校驗', en: 'Procedural Rhetoric · 3 Mineral Mechanics, Color-Accessibility & Engine Safety' },
          kind: 'dunhuang-mechanics',
          boardEyebrow: { zh: '03 / PROCEDURAL RHETORIC & ACCESSIBLE ENGINE', en: '03 / PROCEDURAL RHETORIC & ACCESSIBLE ENGINE' },
          boardTitle: { zh: '三色礦物顏料 × 幾何圖騰無障礙映射 × 節拍模組化拼塊', en: '3 Mineral Pigments × Geometric Accessibility × Beat-Driven Preset Chunks' },
          blocks: [
            {
              kicker: { zh: '▲ 三角 · 破障（壁畫清障）', en: '▲ TRIANGLE · SMASH (MURAL CLEAR)' },
              heading: { zh: '朱砂（原紅色 · 撞碎）', en: 'Cinnabar (Red · Smash)' },
              body: { zh: '正面衝破風沙侵蝕與牆皮剝落障礙，觸發礦石粉塵粒子迸濺，大幅提升當前區段壁畫修復度。', en: 'Charge through sand-erosion and flaking plaster obstacles, triggering mineral dust bursts and major restoration gain.' },
              accent: '#D9483B',
              badge: 'CLEAR',
            },
            {
              kicker: { zh: '≈ 雲紋 · 躍升（飛天藻井）', en: '≈ CLOUD WAVE · LEAP (CAISSON CEILING)' },
              heading: { zh: '石青（原藍色 · 高跳）', en: 'Azurite (Blue · High Jump)' },
              body: { zh: '觸發 1.35× 強化躍升踏上雲紋高軌，沿拋物線軌跡收割散落半空的壁畫青綠顏料珠。', en: 'Triggers a 1.35× boosted leap onto high cloud rails to harvest floating azurite & malachite pigment orbs.' },
              accent: '#2B6CB0',
              badge: '1.35× JUMP',
            },
            {
              kicker: { zh: '✦ 星芒 · 聚金（金箔復原）', en: '✦ STAR · MAGNET (GOLD LEAF RESTORE)' },
              heading: { zh: '雌黃（原黃色 · 磁吸）', en: 'Orpiment (Yellow · Magnet)' },
              body: { zh: '激活 1.14× 衝刺並開啟三道磁吸光環，聚攏沿途散逸的描金紋飾與失色金箔碎片。', en: 'Activates a 1.14× sprint with a 3-lane magnetic aura drawing in scattered gilded motifs and gold-leaf shards.' },
              accent: '#D69E2E',
              badge: '1.14× DASH',
            },
            {
              kicker: { zh: 'ONBOARDING & ENGINE SAFETY', en: 'ONBOARDING & ENGINE SAFETY' },
              heading: { zh: '漸進降維引導 ＋ 安全路徑可達性校驗', en: 'Progressive Onboarding + Reachability Verification' },
              body: { zh: '0–20s 單色暢跑建立即時上色快感，20–90s 依次解鎖雙色與三色切換；Unity 底層升級為節拍驅動 Preset Chunks ＋ 安全路徑可達性校驗，杜絕無解僵局。', en: '0–20s single-color run builds instant joy before unlocking 2- and 3-color switches (20–90s); Unity engine upgrades to beat-synced Preset Chunks with path-reachability checks to eliminate impossible patterns.' },
              accent: '#e2ff3d',
              badge: '0–90S FLOW',
            },
          ],
        },
        {
          index: '04 / 04',
          caption: { zh: '展廳落地與傳播閉環 · 實時著色 Shader、民樂聲景協同與硬體部署清單', en: 'Exhibition Deployment · Real-Time Shader, Spatial Audio & Turnkey Hardware' },
          kind: 'editorial-board',
          boardEyebrow: { zh: '04 / EXHIBITION DEPLOYMENT & CULTURAL IMPACT', en: '04 / EXHIBITION DEPLOYMENT & CULTURAL IMPACT' },
          boardTitle: { zh: '低成本、零穿戴、可複用於美術館與商業快閃的完整落地規格', en: 'Low-Cost, Wear-Free Turnkey Spec for Museums & Cultural Pop-Ups' },
          swatches: [
            { name: { zh: '氧化灰暗態', en: 'Oxidized Grey' }, hex: '#5A5854', note: { zh: '初始風化壁畫底層', en: 'Initial weathered mural state' } },
            { name: { zh: '實時著色波', en: 'Live Shader Wave' }, hex: '#C84B31', note: { zh: '成功清障觸發擴散上色', en: 'Real-time restoration wave' } },
            { name: { zh: '石青礦彩態', en: 'Azurite Restored' }, hex: '#2B6CB0', note: { zh: '飛天藻井高軌原色復原', en: 'High-rail pigment restored' } },
            { name: { zh: '金箔鎏光態', en: 'Gilded Gold Leaf' }, hex: '#E3B341', note: { zh: '磁吸聚金點亮描金紋飾', en: 'Final gold-leaf illumination' } },
          ],
          blocks: [
            {
              kicker: { zh: 'VISUAL & AUDIO', en: 'VISUAL & AUDIO' },
              heading: { zh: '動態 Shader 上色 × 琵琶編鐘空間聲景', en: 'Live Restoration Shader × Traditional Soundscape' },
              body: { zh: '主屏呈現 3D 賽道，兩側延伸投影敦煌窟頂與飛天壁畫；三色切換同步觸發琵琶、編鐘、胡琴音色節拍提示，強化聽覺辨識與心流體驗。', en: 'Main screen runs the 3D track while side walls project expanding Dunhuang ceilings; each color switch triggers distinct Pipa, Bianzhong bell, or Huqin musical cues.' },
            },
            {
              kicker: { zh: 'VIRAL TAKEAWAY', en: 'VIRAL TAKEAWAY' },
              heading: { zh: '90 秒專屬數字修復長卷 ＋ 掃碼分享', en: 'Personalized 90s Digital Scroll via QR Code' },
              body: { zh: '依據觀眾本局朱砂／石青／雌黃採集比例即時合成獨一無二的數字修復長卷與礦物顏料科普卡，掃碼保存並分享社群，延伸線下展廳生命週期。', en: 'Synthesizes a unique digital mural scroll + pigment card weighted by the player’s collected pigment ratios—ready to save and share via QR code.' },
            },
            {
              kicker: { zh: 'TURNKEY HARDWARE', en: 'TURNKEY HARDWARE' },
              heading: { zh: '標準化輕量展廳硬體配置（3m × 4m 即可落地）', en: 'Compact Turnkey Hardware (Fits 3m × 4m Footprint)' },
              body: { zh: '僅需 1 枚普通廣角 USB 攝像頭（MediaPipe 推論）、1 組三鍵凹凸發光微動拍打控制台（USB HID 直連 SwitchColor）、雙通道投影／LED 屏與標準 RTX PC 主機，即可快速巡展部署。', en: 'Requires only 1 standard wide-angle USB webcam (MediaPipe), 1 custom 3-button tactile USB-HID console wired to SwitchColor, projection/LED canvas, and 1 standard RTX workstation.' },
            },
          ],
        },
      ],
    },
  ] as PortfolioProject[],

  honorsTable: [
    {
      year: '2026 — 2027',
      title: { zh: '嶺南大學（香港）· 藝術科技與商業理學碩士（MScATB）錄取在讀', en: 'Lingnan University (HK) · MSc in ArtTech & Business Candidate' },
      category: { zh: 'ACADEMIC / HK', en: 'ACADEMIC / HK' },
    },
    {
      year: '2021.05',
      title: { zh: '《閬中古城》文化紀錄片 · 學院優秀實習作品評選提名', en: '"Ancient City of Langzhong" Documentary · Outstanding Project Nomination' },
      category: { zh: 'FILM / NOMINEE', en: 'FILM / NOMINEE' },
    },
    {
      year: '2018 — 2022',
      title: { zh: '四川傳媒學院二等獎學金 · 校級優秀班幹部', en: 'Second-Class Scholarship · Outstanding Student Leader' },
      category: { zh: 'SCHOLARSHIP', en: 'SCHOLARSHIP' },
    },
    {
      year: 'AWARD',
      title: { zh: '「青春中國」四川地區書畫組三等獎', en: '"Youth China" Sichuan Painting & Calligraphy — 3rd Prize' },
      category: { zh: 'FINE ARTS', en: 'FINE ARTS' },
    },
    {
      year: 'CREDENTIALS',
      title: { zh: '普通話水平測試二級甲等 · 英語 IELTS 6 · 日語能力考試 JLPT N4', en: 'Mandarin Level 2A · English IELTS 6 · Japanese JLPT N4' },
      category: { zh: 'TRILINGUAL', en: 'TRILINGUAL' },
    },
  ] as HonorRow[],
};

export const STAGE_META: { id: StageId; index: string; label: BilingualText }[] = [
  { id: 'earth', index: '00', label: { zh: '深空地球', en: 'ORBIT' } },
  { id: 'china', index: '01', label: { zh: '聚焦中國', en: 'CHINA' } },
  { id: 'zhengzhou', index: '02', label: { zh: '鄭州', en: 'ZHENGZHOU' } },
  { id: 'chengdu', index: '03', label: { zh: '成都', en: 'CHENGDU' } },
  { id: 'hongkong', index: '04', label: { zh: '香港', en: 'HONG KONG' } },
  { id: 'capabilities', index: '05', label: { zh: '作品集與能力', en: 'WORKS & CV' } },
];
