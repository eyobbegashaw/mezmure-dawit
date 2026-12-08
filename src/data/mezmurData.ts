import { DayInfo, SectionInfo, Track } from '../types';

export const SECTIONS: SectionInfo[] = [
  { id: '01_Fikare', title: 'ፍቃሬ' },
  { id: '02_Adihineni', title: 'አድኅነኒ' },
  { id: '03_Amlakiye', title: 'አምላኪየ' },
  { id: '04_Bitsuan', title: 'ብፁዓን' },
  { id: '05_Kemeyafekir', title: 'ከመ ያፈቅር' },
  { id: '06_Lemnt_Yizehar', title: 'ለምንት ይዜኀር' },
  { id: '07_Akonu', title: 'አኮኑ' },
  { id: '08_Egzio_Kuneneke', title: 'እግዚኦ ኩነኔከ' },
  { id: '09_Egziabher_Kome', title: 'እግዚአብሔር ቆመ' },
  { id: '10_Yiheys', title: 'ይኄይስ' },
  { id: '11_Simani', title: 'ስማዓኒ' },
  { id: '12_Bitsue_Biesi', title: 'ብፁዕ ብእሲ' },
  { id: '13_Tefesahiku', title: 'ተፈሣሕኩ' },
  { id: '14_Tezekero', title: 'ተዘከሮ' },
  { id: '15_Kalye', title: 'ቃልየ' },
  { id: '16_Mehalye_Selomon', title: 'መሃልየ ሰሎሞን' },
  { id: '17_Nebiyat', title: 'ነቢያት' },
];

export const DAYS: DayInfo[] = [
  { id: 'mon', title: 'ዘሰኑይ', sectionIds: ['01_Fikare', '02_Adihineni', '03_Amlakiye'] },
  { id: 'tue', title: 'ዘሠሉስ', sectionIds: ['04_Bitsuan', '05_Kemeyafekir', '06_Lemnt_Yizehar'] },
  { id: 'wed', title: 'ዘረቡዕ', sectionIds: ['07_Akonu', '08_Egzio_Kuneneke'] },
  { id: 'thu', title: 'ዘሐሙስ', sectionIds: ['09_Egziabher_Kome', '10_Yiheys', '11_Simani'] },
  { id: 'fri', title: 'ዘዓርብ', sectionIds: ['12_Bitsue_Biesi', '13_Tefesahiku'] },
  { id: 'sat', title: 'ዘቀዳሚት', sectionIds: ['14_Tezekero', '15_Kalye'] },
  { id: 'sun', title: 'ዘሰንበተ ክርስቲያን', sectionIds: ['16_Mehalye_Selomon', '17_Nebiyat'] },
];

export const makeFiles = (id: string): string[] => {
  const n = Number(id.slice(0, 2));
  if (n === 1) return Array.from({ length: 10 }, (_, i) => `${i + 1}.mp3`);
  if (n >= 2 && n <= 11) {
    return Array.from({ length: 10 }, (_, i) => `${(n - 1) * 10 + i + 1}.mp3`);
  }
  if (n === 12) {
    return [
      ...Array.from({ length: 7 }, (_, i) => `${111 + i}.mp3`),
      '118.mp3',
      ...Array.from({ length: 22 }, (_, i) => `118.1(${i + 1}).mp3`),
      '119.mp3',
      '120.mp3',
    ];
  }
  if (n === 13) return Array.from({ length: 10 }, (_, i) => `${121 + i}.mp3`);
  if (n === 14) return Array.from({ length: 10 }, (_, i) => `${131 + i}.mp3`);
  if (n === 15) return Array.from({ length: 10 }, (_, i) => `${141 + i}.mp3`);
  if (n === 16) return Array.from({ length: 5 }, (_, i) => `${i + 1}.mp3`);
  return ['1.0.mp3', ...Array.from({ length: 15 }, (_, i) => `${i + 1}.mp3`)];
};

const GEEZ_ONES = ['', '፩', '፪', '፫', '፬', '፭', '፮', '፯', '፰', '፱'];
const GEEZ_TENS = ['', '፲', '፳', '፴', '፵', '፶', '፷', '፸', '፹', '፺'];

export const toGeez = (n: number): string => {
  if (!Number.isInteger(n) || n <= 0) return String(n);
  if (n >= 10000) {
    const hi = Math.floor(n / 10000);
    const lo = n % 10000;
    return (hi === 1 ? '' : toGeez(hi)) + '፼' + (lo ? toGeez(lo) : '');
  }
  if (n >= 100) {
    const h = Math.floor(n / 100);
    const r = n % 100;
    return (h === 1 ? '' : toGeez(h)) + '፻' + (r ? toGeez(r) : '');
  }
  return GEEZ_TENS[Math.floor(n / 10)] + GEEZ_ONES[n % 10];
};

export const formatTrackTitle = (name: string): string =>
  'መዝሙር ' +
  name.replace(/\.mp3$/i, '').replace(/\d+/g, (m) => toGeez(Number(m)));

export const makeTrack = (section: string, name: string): Track => ({
  id: `${section}/${name}`,
  name,
  section,
  title: formatTrackTitle(name),
});

export const formatSectionRange = (id: string): string => {
  const files = makeFiles(id);
  return `${formatTrackTitle(files[0])} እስከ ${formatTrackTitle(files[files.length - 1])}`;
};

export const getTrackAudioUrl = (trackId: string): string =>
  `/assets/audio/${trackId}`;

export const formatTime = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
};
