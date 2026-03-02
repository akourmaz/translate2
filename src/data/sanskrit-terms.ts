// Sanskrit / Vedic terms that should NOT be translated
// These terms are preserved as-is in both RU→EN and EN→RU directions

export const sanskritTerms = new Set([
  // Core philosophical terms
  'karma', 'dharma', 'atma', 'atman', 'brahman', 'paramatma',
  'moksha', 'mukti', 'samsara', 'maya', 'lila', 'leela',
  'bhakti', 'jnana', 'yoga', 'prema', 'rasa', 'shakti',
  'ahimsa', 'tapas', 'seva', 'sadhana', 'siddhi',
  'nirvana', 'samadhi', 'prakriti', 'purusha', 'guna',
  'sattva', 'rajas', 'tamas', 'avidya', 'vidya',
  'tattva', 'sutra', 'tantra', 'yantra', 'mudra',

  // Devotional terms
  'mantra', 'japa', 'kirtan', 'bhajan', 'arati', 'aarti',
  'puja', 'pujа', 'archana', 'abhisheka', 'homa', 'yajna', 'yagna',
  'prasad', 'prasadam', 'charanamrita', 'tulasi', 'tilak',
  'darshan', 'darshana', 'parikrama', 'pradakshina',
  'diksha', 'sannyasa', 'vairagya', 'nama', 'hari-nama',

  // Deities and personalities
  'krishna', 'krsna', 'govinda', 'gopala', 'madhava', 'keshava',
  'vishnu', 'narayana', 'rama', 'hari', 'vasudeva',
  'shiva', 'mahesh', 'brahma', 'ganesha', 'ganesh',
  'radha', 'radharani', 'sita', 'lakshmi', 'saraswati',
  'chaitanya', 'mahaprabhu', 'nityananda',
  'prabhupada', 'srila', 'goswami', 'gosvami',
  'acharya', 'guru', 'swami', 'sadhu', 'mahatma',
  'avatara', 'avatar',

  // Scriptures
  'veda', 'vedas', 'rig-veda', 'sama-veda', 'yajur-veda', 'atharva-veda',
  'upanishad', 'upanishads', 'purana', 'puranas',
  'bhagavad-gita', 'gita', 'bhagavatam',
  'srimad-bhagavatam', 'srimad', 'bhagavata',
  'ramayana', 'mahabharata', 'vedanta', 'vedanta-sutra',
  'brahma-sutra', 'shrimad', 'shastra', 'shastras', 'shloka',

  // Places and institutions
  'vrindavan', 'vrindavana', 'mathura', 'dvaraka', 'dwarka',
  'ayodhya', 'puri', 'mayapur', 'navadvipa',
  'vaikuntha', 'goloka', 'gokula',
  'ashram', 'ashrama', 'gurukula', 'mandir', 'dham', 'dhama',
  'iskcon',

  // Social / community
  'sangha', 'sanga', 'satsang', 'varnashrama',
  'brahmana', 'kshatriya', 'vaishya', 'shudra',
  'brahmachari', 'grihastha', 'vanaprastha', 'sannyasi',
  'devotee', 'bhakta', 'vaishnava', 'vaishnavа',

  // Maha-mantra specific
  'hare', 'om', 'aum', 'namaste', 'namaskar',

  // Russian transliterations of key terms
  'карма', 'дхарма', 'атма', 'атман', 'брахман', 'параматма',
  'кришна', 'кршна', 'говинда', 'гопала', 'мадхава',
  'вишну', 'нараяна', 'рама', 'хари', 'васудева',
  'радха', 'радхарани', 'сита', 'лакшми', 'сарасвати',
  'шива', 'брахма', 'ганеша',
  'чайтанья', 'махапрабху', 'нитьянанда',
  'прабхупада', 'шрила', 'госвами',
  'бхакти', 'джнана', 'йога', 'према', 'раса', 'шакти',
  'мантра', 'джапа', 'киртан', 'бхаджан', 'арати',
  'пуджа', 'прасад', 'прасадам', 'туласи', 'тилак',
  'даршан', 'даршана', 'парикрама',
  'мокша', 'мукти', 'самсара', 'майя', 'лила',
  'ахимса', 'тапас', 'сева', 'садхана', 'сиддхи',
  'самадхи', 'пракрити', 'пуруша', 'гуна',
  'саттва', 'раджас', 'тамас',
  'веда', 'веды', 'упанишады', 'пурана', 'пураны',
  'бхагавад-гита', 'гита', 'бхагаватам',
  'шримад-бхагаватам', 'шримад',
  'рамаяна', 'махабхарата', 'веданта',
  'вриндаван', 'матхура', 'дварака',
  'ашрам', 'гурукула', 'мандир', 'дхам', 'дхама',
  'санга', 'сатсанг', 'варнашрама',
  'брахмачари', 'грихастха', 'ванапрастха', 'санньяси',
  'бхакта', 'вайшнав',
  'харе', 'ом', 'аум', 'намасте',
  'аватара', 'аватар',
  'гуру', 'свами', 'садху', 'махатма', 'ачарья',
]);

// Formatted list for LLM prompt injection
export const sanskritTermsForPrompt = Array.from(sanskritTerms)
  .filter((t) => /^[a-z]/.test(t)) // Only Latin terms for prompt (less tokens)
  .join(', ');
