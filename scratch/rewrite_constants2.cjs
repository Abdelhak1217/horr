const fs = require('fs');
const path = require('path');

const constantsPath = path.join(__dirname, '../constants.tsx');
let content = fs.readFileSync(constantsPath, 'utf8');

const replacements = [
  // SUGGESTIONS
  { src: '"Web Development"', dest: "'mock.cat.web'" },
  { src: '"Cyber Security Audit"', dest: "'mock.sug.cyber'" },
  { src: '"AI Consulting"', dest: "'mock.cat.ai'" },
  { src: '"Cloud Architecture"', dest: "'mock.sug.cloud'" },
  { src: '"Graphic Design"', dest: "'mock.cat.design'" },
  { src: '"Video Editing"', dest: "'mock.cat.video'" },
  { src: '"Voice Over"', dest: "'mock.cat.audio'" },
  { src: '"Data Science"', dest: "'mock.cat.data'" },
  { src: '"Mobile App Development"', dest: "'mock.sug.mobile'" },
  { src: '"SEO Optimization"', dest: "'mock.sug.seo'" },
  // CATEGORIES
  { src: '"Programming"', dest: "'mock.cat.prog'" },
  { src: '"Security"', dest: "'mock.cat.sec'" },
  { src: '"AI"', dest: "'mock.cat.ai_short'" },
  { src: '"Cloud"', dest: "'mock.cat.cloud_short'" },
  { src: '"Design"', dest: "'mock.cat.design_short'" },
  { src: '"Video"', dest: "'mock.cat.video_short'" },
  { src: '"Audio"', dest: "'mock.cat.audio_short'" },
  { src: '"Data"', dest: "'mock.cat.data_short'" },
  { src: '"Marketing"', dest: "'mock.cat.marketing'" },
  { src: '"Cyber Security"', dest: "'mock.cat.cyber'" },
  { src: '"Crypto & Blockchain"', dest: "'mock.cat.crypto'" },
  // TRENDING_SEARCHES
  { src: '"React Developer"', dest: "'mock.trend.react'" },
  { src: '"Logo Design"', dest: "'mock.trend.logo'" },
  { src: '"AI Content Creator"', dest: "'mock.trend.ai_creator'" },
  { src: '"Blockchain Expert"', dest: "'mock.trend.blockchain'" },
];

replacements.forEach(r => {
  content = content.replace(new RegExp(r.src, 'g'), r.dest);
});

fs.writeFileSync(constantsPath, content);
console.log('constants.tsx updated');

const enKeys = {
  'mock.sug.cyber': 'Cyber Security Audit',
  'mock.sug.cloud': 'Cloud Architecture',
  'mock.sug.mobile': 'Mobile App Development',
  'mock.sug.seo': 'SEO Optimization',
  'mock.cat.prog': 'Programming',
  'mock.cat.sec': 'Security',
  'mock.cat.ai_short': 'AI',
  'mock.cat.cloud_short': 'Cloud',
  'mock.cat.design_short': 'Design',
  'mock.cat.video_short': 'Video',
  'mock.cat.audio_short': 'Audio',
  'mock.cat.data_short': 'Data',
  'mock.cat.marketing': 'Marketing',
  'mock.cat.cyber': 'Cyber Security',
  'mock.cat.crypto': 'Crypto & Blockchain',
  'mock.cat.video': 'Video Editing',
  'mock.cat.audio': 'Voice Over',
  'mock.cat.data': 'Data Science',
  'mock.trend.react': 'React Developer',
  'mock.trend.logo': 'Logo Design',
  'mock.trend.ai_creator': 'AI Content Creator',
  'mock.trend.blockchain': 'Blockchain Expert',
};

const arKeys = {
  'mock.sug.cyber': 'تدقيق الأمن السيبراني',
  'mock.sug.cloud': 'بنية الحوسبة السحابية',
  'mock.sug.mobile': 'تطوير تطبيقات الجوال',
  'mock.sug.seo': 'تحسين محركات البحث SEO',
  'mock.cat.prog': 'البرمجة',
  'mock.cat.sec': 'الأمن',
  'mock.cat.ai_short': 'ذكاء اصطناعي',
  'mock.cat.cloud_short': 'سحابة',
  'mock.cat.design_short': 'تصميم',
  'mock.cat.video_short': 'فيديو',
  'mock.cat.audio_short': 'صوت',
  'mock.cat.data_short': 'بيانات',
  'mock.cat.marketing': 'تسويق',
  'mock.cat.cyber': 'الأمن السيبراني',
  'mock.cat.crypto': 'العملات الرقمية',
  'mock.cat.video': 'تحرير الفيديو',
  'mock.cat.audio': 'التعليق الصوتي',
  'mock.cat.data': 'علم البيانات',
  'mock.trend.react': 'مطور React',
  'mock.trend.logo': 'تصميم شعار',
  'mock.trend.ai_creator': 'صانع محتوى ذكاء اصطناعي',
  'mock.trend.blockchain': 'خبير بلوكشين',
};

const keysPath = path.join(__dirname, 'keys2.json');
fs.writeFileSync(keysPath, JSON.stringify({ en: enKeys, ar: arKeys, fr: enKeys }, null, 2));
console.log('keys2.json generated');
