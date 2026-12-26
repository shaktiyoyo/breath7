// 每週內容都在這裡修改。改完存檔即可，學員已經寫下的紀錄不受影響。
// moves：當週動作名稱，例如 ['動作一', '動作二']；留空時會顯示 COMMON_MOVES。
const WEEKS = [
  { n: 1, date: '2027-01-06', theme: '扎根', sub: '回到身體', moves: [],
    sutra: '體位，安穩而自在。', ref: '《瑜伽經》2.46', sans: 'sthira-sukham āsanam',
    ask: '當雙腳碰到地面，身體的哪一個地方，最先安穩下來？' },
  { n: 2, date: '2027-01-13', theme: '呼吸', sub: '找回節奏', moves: [],
    sutra: '或者，藉由呼氣與氣息的停留，心得以安定。', ref: '《瑜伽經》1.34', sans: 'pracchardana-vidhāraṇābhyāṃ vā prāṇasya',
    ask: '這一週，什麼時候的呼吸最短？什麼時候，妳終於吐出一口長長的氣？' },
  { n: 3, date: '2027-01-20', theme: '流動', sub: '喚醒骨盆', moves: [],
    sutra: '鬆開用力，融入無邊的遼闊。', ref: '《瑜伽經》2.47', sans: 'prayatna-śaithilyānanta-samāpattibhyām',
    ask: '生活裡，有哪一件事，妳可以少用一點力氣？' },
  { n: 4, date: '2027-01-27', theme: '溫暖', sub: '點亮能量', moves: [],
    sutra: '或者，安住於內在那無憂的光明。', ref: '《瑜伽經》1.36', sans: 'viśokā vā jyotiṣmatī',
    ask: '最近，是什麼讓妳的心暖了起來？' },
  { n: 5, date: '2027-02-03', theme: '釋放', sub: '放下緊繃', moves: [],
    sutra: '透過練習與放下，心的波動漸漸止息。', ref: '《瑜伽經》1.12', sans: 'abhyāsa-vairāgyābhyāṃ tan-nirodhaḥ',
    ask: '有什麼，是妳已經背了很久，現在可以輕輕放下的？' },
  { n: 6, date: '2027-02-17', theme: '滋養', sub: '好好休息', moves: [],
    sutra: '從知足之中，得到無上的喜悅。', ref: '《瑜伽經》2.42', sans: 'saṃtoṣād anuttamaḥ sukha-lābhaḥ',
    ask: '今天，有哪一個小小的片刻，已經足夠好？' },
  { n: 7, date: '2027-02-24', theme: '綻放', sub: '看見自己', moves: [],
    sutra: '那時，觀看者安住於自己本來的樣貌。', ref: '《瑜伽經》1.3', sans: 'tadā draṣṭuḥ svarūpe ’vasthānam',
    ask: '不必成為誰的時候，妳是什麼樣子？' },
  { n: 8, date: '2027-03-03', theme: '圓滿', sub: '帶著練習生活', moves: [],
    sutra: '長久、不間斷、懷著敬意地練習，根基便會穩固。', ref: '《瑜伽經》1.14', sans: 'sa tu dīrgha-kāla-nairantarya-satkārāsevito dṛḍha-bhūmiḥ',
    ask: '這八週裡，妳想把哪一個小小的練習，帶回往後的日子？' },
];

// 過年停課週
const BREAK = { date: '2027-02-10', title: '過年安頓週', text: '這一週沒有課。讓身體過年，也讓心回家。',
  sutra: '對喜樂的人友愛，對受苦的人慈悲，對善歡喜，對不善保持平靜，心便清明。', ref: '《瑜伽經》1.33' };

// 每週都能勾選的項目
const COMMON_MOVES = ['跟著課程回看練習', '呼吸練習', '瑜伽睡眠'];

const BODY = ['緊繃', '疲倦', '沉重', '痠痛', '平穩', '溫暖', '輕盈', '有力氣'];
const MOOD = ['煩躁', '低落', '不安', '想哭', '平靜', '安心', '開心', '感謝'];
