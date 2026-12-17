import active from './active.json' with { type: 'json' }
export type Emotion = 'calm' | 'compassionate' | 'joyful' | 'sorrowful' | 'reassuring' | 'reflective' | 'neutral' | 'peaceful' | 'concerned' | 'happy' | 'surprised' | 'sad' | 'determined' | 'mysterious' | 'authoritative' | 'angry' | 'devotional'
export type Channel = 'voice' | 'narrator' | 'puzzleVoice'
type Profile = {
  id: string
  name: string
  tone: string
  provider: 'local' | 'browser'
  voiceId: string
  language: string
  volume: number
  reverb: number
  fallback: string
  recordings: Record<string, string>
  takes: Record<string, Partial<Record<Emotion, string>>>
  channel: Channel
}

function profile(id: string, name: string, tone: string, reverb: number, voiceId: string): Profile {
  const channel = id === 'puzzle_narrator' ? 'puzzleVoice'
    : id.includes('narrator') || id === 'divine_guidance' ? 'narrator' : 'voice'
  return { id, name, tone, reverb, voiceId, channel,
    provider: 'local', language: 'hi-IN', volume: 1, fallback: '', recordings: {}, takes: {} }
}

export const profiles = {

  narrator: profile('narrator', 'Narrator', 'Deliberate epic baritone', .06, 'hm_omega/am_onyx/0.54'),
  rama: profile('rama', 'Shri Ram', 'Warm and composed', 0, 'hm_psi/bm_daniel/0.18'),
  lakshman: profile('lakshman', 'Lakshman', 'Young and energetic', 0, 'hm_omega/am_puck/0.42'),
  forest_sage: profile('forest_sage', 'Rishi Aruna', 'Elderly, patient and textured', .025, 'hm_psi/bm_lewis/0.57'),
  puzzle_narrator: profile('puzzle_narrator', 'Puzzle narrator', 'Soft and mysterious', .09, 'hf_beta/af_nicole/0.48'),
  kaikeyi: profile('kaikeyi', 'Mata Kaikeyi', 'Resolute royal alto', .02, 'hf_beta/bf_lily/0.26'),
  dasharath: profile('dasharath', 'Maharaja Dasharath', 'Elderly king, restrained grief', .02, 'hm_omega/bm_george/0.64'),
  sita: profile('sita', 'Mata Sita', 'Gentle and compassionate', 0, 'hf_alpha/hf_alpha/0'),
  ravana: profile('ravana', 'Ravana', 'Commanding royal baritone', .04, 'hm_psi/am_onyx/0.61'),
  atri: profile('atri', 'Atri', 'Measured and reflective', 0, 'hm_omega/bm_lewis/0.46'),
  anasuya: profile('anasuya', 'Anasuya', 'Warm and attentive', 0, 'hf_beta/bf_emma/0.4'),
  vishwamitra: profile('vishwamitra', 'Vishwamitra', 'Wise and firm', .02, 'hm_psi/am_fenrir/0.45'),
  mayuraksha: profile('mayuraksha', 'Mayuraksha', 'Lonely and guarded', .04, 'hm_omega/am_echo/0.49'),
  quest_narrator: profile('quest_narrator', 'Quest narrator', 'Clear and brief', 0, 'hf_beta/hf_beta/0'),
  divine_guidance: profile('divine_guidance', 'Divine guidance', 'Airy and peaceful', .11, 'hf_alpha/bf_emma/0.5'),
  mythology_narrator: profile('mythology_narrator', 'Mythology narrator', 'Conversational storyteller', .02, 'hm_psi/bm_george/0.34'),
  kaushalya: profile('kaushalya', 'Mata Kaushalya', 'Warm and maternal', 0, 'hf_alpha/bf_lily/0.46'),
  sumitra: profile('sumitra', 'Mata Sumitra', 'Calm and reassuring', 0, 'hf_beta/hf_alpha/0.5'),
  bharat: profile('bharat', 'Bharat', 'Sincere and tender', 0, 'hm_omega/bm_daniel/0.37'),
  shatrughna: profile('shatrughna', 'Shatrughna', 'Youthful and clear', 0, 'hm_psi/am_puck/0.5'),
  manthara: profile('manthara', 'Manthara', 'Elderly, quiet and persuasive', 0, 'hf_alpha/af_nicole/0.54'),
  hanuman: profile('hanuman', 'Hanuman', 'Devotional and spirited', .02, 'hm_omega/am_fenrir/0.52'),
  meghnad: profile('meghnad', 'Meghnad', 'Confident and enigmatic', .02, 'hm_psi/am_echo/0.5'),
  kumbhakarna: profile('kumbhakarna', 'Kumbhakarna', 'Very low and resonant', .04, 'hm_omega/am_onyx/0.72'),
  shurpanakha: profile('shurpanakha', 'Shurpanakha', 'Expressive and dramatic', .02, 'hf_beta/bf_lily/0.61'),
}
export type Speaker = keyof typeof profiles
export type Line = {
  id: string
  speakerId: Speaker
  speakerName: string
  subtitle: string
  spokenText: string
  emotion: Emotion
  voiceProfile: Speaker
  audioFile: string
  context: string
  intensity: number
  style: string
  emphasis: string
  gapMs: number
  alternatives?: { audioFile: string; durationMs: number; starts: number[] }[]
  durationMs: number
  source: 'human' | 'neural' | 'supertonic' | 'kokoro' | 'missing'
  review: 'pending' | 'approved' | 'legacy' | 'missing'
  beats: { subtitle: string; spokenText: string; startMs: number; pauseMs: number; pace: number }[]
}

export const originals: Record<string, Line> = {}
const runtime: Record<string, Line> = active as Record<string, Line>

function cue(id: string, speakerId: Speaker, emotion: Emotion, subtitle: string, spokenText: string): Line {
  const profile = profiles[speakerId]
  const audioFile = speakerId + '/' + id + '.ogg'
  const context = id.startsWith('room_') ? 'Arrival' : id.startsWith('sample_') ? 'Casting audition'
    : id.startsWith('route_') ? 'Trail advice' : id.startsWith('note_') ? 'Inscription' : 'Forest conversation'
  originals[id] = { id, speakerId, speakerName: profile.name, voiceProfile: speakerId, emotion, subtitle,
    spokenText, audioFile, context, style: profile.tone, intensity: 2, emphasis: '', gapMs: 360,
    durationMs: 0, source: 'kokoro', review: 'legacy',
    beats: [{ subtitle, spokenText, startMs: 0, pauseMs: 0, pace: 1 }] }
  const line = runtime[id] ?? originals[id]
  profiles[line.speakerId].recordings[id] = line.audioFile
  return line
}

// Stable IDs are shared by the script, recording manifest, and development tools.
export const lines = {

  sage_lights: cue('sage_lights', 'forest_sage', 'happy', 'Jharne mein phir deep jhalak rahe hain. Aapka aabhar.', 'झरने में फिर दीप झलक रहे हैं। आपका आभार।'),
  sage_brothers: cue('sage_brothers', 'forest_sage', 'happy', 'Dono bhaiyon ko saath dekhkar hriday prasann hai.', 'दोनों भाइयों को साथ देखकर हृदय प्रसन्न है।'),
  sage_ask: cue('sage_ask', 'forest_sage', 'peaceful', 'Poochhiye, Prabhu.', 'पूछिए, प्रभु।'),
  sage_path: cue('sage_path', 'forest_sage', 'peaceful', 'Gufa ke upar do chattanein hain. Doosri se mandir ka dwar dikhega.', 'गुफा के ऊपर दो चट्टानें हैं। दूसरी से मंदिर का द्वार दिखेगा।'),
  sage_thanks: cue('sage_thanks', 'forest_sage', 'happy', 'Aapne toh deep jala diye. Ab unki dekhbhaal main karunga.', 'आपने तो दीप जला दिए। अब उनकी देखभाल मैं करूँगा।'),
  sage_request: cue('sage_request', 'forest_sage', 'concerned', 'Jharne ke peechhe ek mandir hai. Mudra milne par Divya Drishti se jal ke paar dekhiye. Kya aap wahan ke deep jala sakte hain?', 'झरने के पीछे एक मंदिर है। मुद्रा मिलने पर दिव्य दृष्टि से जल के पार देखिए। क्या आप वहाँ के दीप जला सकते हैं?'),
  sage_warning: cue('sage_warning', 'forest_sage', 'concerned', 'Prabhu Ram, is van mein ek rahasyamayi maya phail rahi hai. Lakshman ek pracheen gufa ke andar us maya mein phans gaye hain.', 'प्रभु राम, इस वन में एक रहस्यमयी माया फैल रही है। लक्ष्मण एक प्राचीन गुफा के अंदर उस माया में फँस गए हैं।'),
  rama_path: cue('rama_path', 'rama', 'devotional', 'Maharishi, kripya mujhe us sthan ka marg batayein.', 'महर्षि, कृपया मुझे उस स्थान का मार्ग बताएँ।'),
  sage_seal: cue('sage_seal', 'forest_sage', 'mysterious', 'Van ke purane mandir mein ek divya chihn chhupa hai. Uske bina gufa ka dwar nahi khulega.', 'वन के पुराने मंदिर में एक दिव्य चिह्न छुपा है। उसके बिना गुफा का द्वार नहीं खुलेगा।'),
  keeper_story: cue('keeper_story', 'mayuraksha', 'sad', 'Main Mayuraksha hoon. Jab mere saathi chale gaye, maine yahan waqt rok diya. Ab koi akela nahin hoga.', 'मैं मयूराक्ष हूँ। जब मेरे साथी चले गए, मैंने यहाँ वक़्त रोक दिया। अब कोई अकेला नहीं होगा।'),
  rama_listen: cue('rama_listen', 'rama', 'peaceful', 'Kisi ko rok lena uska saath dena nahin hai. Apni yaad mujhe sunao.', 'किसी को रोक लेना उसका साथ देना नहीं है। अपनी याद मुझे सुनाओ।'),
  keeper_echo: cue('keeper_echo', 'mayuraksha', 'mysterious', 'Toh meri pukaar ko ek pratidhwani ki tarah lauta do.', 'तो मेरी पुकार को एक प्रतिध्वनि की तरह लौटा दो।'),
  brother_found: cue('brother_found', 'lakshman', 'concerned', 'Bhaiya, is gufa ki maya ne mujhe yahan rok diya tha.', 'भैया, इस गुफा की माया ने मुझे यहाँ रोक दिया था।'),
  rama_reunited: cue('rama_reunited', 'rama', 'happy', 'Lakshman, ab hum saath milkar apni yatra aage badhayenge.', 'लक्ष्मण, अब हम साथ मिलकर अपनी यात्रा आगे बढ़ाएँगे।'),
  brother_east: cue('brother_east', 'lakshman', 'happy', 'Purab ka raasta seedha ashram jaata hai. Sita bhabhi hamari raah dekh rahi hongi.', 'पूरब का रास्ता सीधा आश्रम जाता है। सीता भाभी हमारी राह देख रही होंगी।'),
  sita_home: cue('sita_home', 'sita', 'happy', 'Tum dono ki aahat ko main door se hi pehchaan gayi.', 'तुम दोनों की आहट को मैं दूर से ही पहचान गई।'),
  brother_bells: cue('brother_bells', 'lakshman', 'happy', 'Bhabhi, aaj dono ghantiyan phir ek saath bajengi.', 'भाभी, आज दोनों घंटियाँ फिर एक साथ बजेंगी।'),
  sita_gift: cue('sita_gift', 'sita', 'happy', 'Tumne har paudhe par kuch phool chhode. Ab panchhi bhi lautenge.', 'तुमने हर पौधे पर कुछ फूल छोड़े। अब पंछी भी लौटेंगे।'),
  sita_nest: cue('sita_nest', 'sita', 'happy', 'Dekho, panchhiyon ne phir se ghosla banaya hai.', 'देखो, पंछियों ने फिर से घोंसला बनाया है।'),
  sita_art: cue('sita_art', 'sita', 'peaceful', 'Tokri mein mere banaye chitra hain.', 'टोकरी में मेरे बनाए चित्र हैं।'),
  sita_flowers: cue('sita_flowers', 'sita', 'peaceful', 'Main yahan surakshit hoon. Ashram ke liye teen phool chahiye. Meri tokri mein unke chitra hain. Doosre phool panchhiyon ke liye chhod dena.', 'मैं यहाँ सुरक्षित हूँ। आश्रम के लिए तीन फूल चाहिए। मेरी टोकरी में उनके चित्र हैं। दूसरे फूल पंछियों के लिए छोड़ देना।'),
  anasuya_deer: cue('anasuya_deer', 'anasuya', 'happy', 'Kal subah hiran bhi yahan paani peene aayenge.', 'कल सुबह हिरन भी यहाँ पानी पीने आएँगे।'),
  atri_spring: cue('atri_spring', 'atri', 'peaceful', 'Ek hi dhaara hai. Iska jal kiska hai?', 'एक ही धारा है। इसका जल किसका है?'),
  anasuya_share: cue('anasuya_share', 'anasuya', 'concerned', 'Atithi ke saath unka bhi dhyaan rakho jo bol nahin sakte. Neeche hirnon ka jhund hai.', 'अतिथि के साथ उनका भी ध्यान रखो जो बोल नहीं सकते। नीचे हिरनों का झुंड है।'),
  atri_return: cue('atri_return', 'atri', 'peaceful', 'Soch kar lautna. Milkar jal baantenge.', 'सोच कर लौटना। मिलकर जल बाँटेंगे।'),
  brother_call: cue('brother_call', 'lakshman', 'determined', 'Bhaiya, mujhe doosri ghanti par bulao. Saathi ke aadeshon mein Interact chuno.', 'भैया, मुझे दूसरी घंटी पर बुलाओ। साथी के आदेशों में इंटरैक्ट चुनो।'),
  rama_memory: cue('rama_memory', 'rama', 'peaceful', 'Isi tarah ki shaakh ke neeche Vishwamitra ne hamein nadi ka geet sunaya tha.', 'इसी तरह की शाख के नीचे विश्वामित्र ने हमें नदी का गीत सुनाया था।'),
  teacher_gift: cue('teacher_gift', 'vishwamitra', 'happy', 'Ab tumne hawa ki taal sun li. Isi ke saath udaan bharna.', 'अब तुमने हवा की ताल सुन ली। इसी के साथ उड़ान भरना।'),
  teacher_song: cue('teacher_song', 'vishwamitra', 'peaceful', 'Pehle nadi ki teen dhwaniyan suno. Baayen, daayen, phir beech mein.', 'पहले नदी की तीन ध्वनियाँ सुनो। बाएँ, दाएँ, फिर बीच में।'),
  keeper_free: cue('keeper_free', 'mayuraksha', 'peaceful', 'Maine apni hi aawaaz suni. Shayad ab main apne saathiyon ko jaane de sakta hoon.', 'मैंने अपनी ही आवाज़ सुनी। शायद अब मैं अपने साथियों को जाने दे सकता हूँ।'),
  brother_today: cue('brother_today', 'lakshman', 'happy', 'Bhaiya, aaj kaunsi pagdandi chunein?', 'भैया, आज कौन सी पगडंडी चुनें?'),
  brother_cave: cue('brother_cave', 'lakshman', 'sad', 'Gufa mein har disha se aapki aawaaz aa rahi thi. Sirf ek aawaaz ne meri baat suni. Tab main samjha ki aap aa gaye.', 'गुफा में हर दिशा से आपकी आवाज़ आ रही थी। सिर्फ़ एक आवाज़ ने मेरी बात सुनी। तब मैं समझा कि आप आ गए।'),
  brother_feather: cue('brother_feather', 'lakshman', 'peaceful', 'Ek pankh. Agar rakshak phir akela pade toh use yaad rahe ki yahan do bhai aaye the.', 'एक पंख। अगर रक्षक फिर अकेला पड़े तो उसे याद रहे कि यहाँ दो भाई आए थे।'),
  rama_lamp: cue('rama_lamp', 'rama', 'peaceful', 'Agli baar uske liye ashram se ek deep le chalenge.', 'अगली बार उसके लिए आश्रम से एक दीप ले चलेंगे।'),
  brother_rest: cue('brother_rest', 'lakshman', 'peaceful', 'Aaj jaldi nahin hai. Chaliye, nadi ke kinare thodi der baithte hain.', 'आज जल्दी नहीं है। चलिए, नदी के किनारे थोड़ी देर बैठते हैं।'),
  note_bark: cue('note_bark', 'puzzle_narrator', 'mysterious', 'Lakshman ne ped par teen pankh banaye hain. Purab mein ek rishi unhi pankhon ko dekh rahe hain.', 'लक्ष्मण ने पेड़ पर तीन पंख बनाए हैं। पूरब में एक ऋषि उन्हीं पंखों को देख रहे हैं।'),
  note_mural: cue('note_mural', 'puzzle_narrator', 'mysterious', '☀    Pehli kiran se    ❀    kamal khila. Phir    ☾    chaand ne use sulaya. Pattharon aur deepon ka yahi kram hai.', 'पहली किरण से कमल खिला। फिर चाँद ने उसे सुलाया। पत्थरों और दीपों का यही क्रम है।'),
  note_leafA: cue('note_leafA', 'puzzle_narrator', 'mysterious', 'Pehle beej, phir jad.  •  Seed → Root', 'पहले बीज, फिर जड़।'),
  note_leafB: cue('note_leafB', 'puzzle_narrator', 'mysterious', 'Phir kali aur aakhir mein phool.  •  Bud → Bloom', 'फिर कली और आखिर में फूल।'),
  note_archiveGift: cue('note_archiveGift', 'puzzle_narrator', 'mysterious', 'Raat ko jab bhi koi yatri is raaste se guzra, usne agle yatri ke liye ek deep chhod diya.', 'रात को जब भी कोई यात्री इस रास्ते से गुज़रा, उसने अगले यात्री के लिए एक दीप छोड़ दिया।'),
  note_trace: cue('note_trace', 'lakshman', 'mysterious', 'Bhaiya, paani mein mera chehra ulta tha. Rakshak ki pukaar bhi ulte kram mein lautana. Aage darpanon mein raasta hai.', 'भैया, पानी में मेरा चेहरा उल्टा था। रक्षक की पुकार भी उल्टे क्रम में लौटाना। आगे दर्पणों में रास्ता है।'),
  note_shrineWall: cue('note_shrineWall', 'puzzle_narrator', 'mysterious', 'Jal mein din ulta chalta hai.   ☾    ❀    ☀', 'जल में दिन उल्टा चलता है। चाँद, कमल, सूरज।'),
  note_prismNote: cue('note_prismNote', 'puzzle_narrator', 'mysterious', 'Chaand ki kiran ko chaaron darpanon se modkar kamal tak pahunchao. Pehle upar, phir daayen.', 'चाँद की किरण को चारों दर्पणों से मोड़कर कमल तक पहुँचाओ। पहले ऊपर, फिर दाएँ।'),
  note_plume: cue('note_plume', 'puzzle_narrator', 'mysterious', 'Aakhri swar se shuru karo. Rakshak ko ulte kram mein jawaab do.', 'आखिरी स्वर से शुरू करो। रक्षक को उल्टे क्रम में जवाब दो।'),
  note_keeper: cue('note_keeper', 'puzzle_narrator', 'mysterious', 'Mayuraksha ne aaj pehli baar apne pankh samet liye.', 'मयूराक्ष ने आज पहली बार अपने पंख समेट लिए।'),
  note_basket: cue('note_basket', 'puzzle_narrator', 'mysterious', 'Ghosla ❀ Paanch pankhudiyan · Nadi ☾ Ardhchandra · Gufa ✦ Taara', 'घोंसला, पाँच पंखुड़ियाँ। नदी, अर्धचंद्र। गुफा, तारा।'),
  room_grove: cue('room_grove', 'narrator', 'peaceful', 'Sita ashram mein surakshit hain. Lakshman ki aawaaz is nadi ke paas kho gayi thi.', 'सीता आश्रम में सुरक्षित हैं। लक्ष्मण की आवाज़ इस नदी के पास खो गई थी।'),
  room_ashram: cue('room_ashram', 'narrator', 'peaceful', 'Vrikshon ke beech ek surakshit aangan. Yahan se van ki har dhwani sunai deti hai.', 'वृक्षों के बीच एक सुरक्षित आँगन। यहाँ से वन की हर ध्वनि सुनाई देती है।'),
  room_temple: cue('room_temple', 'puzzle_narrator', 'mysterious', 'Mandir ki deewaar par din ka poora chakra ukera gaya hai.', 'मंदिर की दीवार पर दिन का पूरा चक्र उकेरा गया है।'),
  room_sanctum: cue('room_sanctum', 'divine_guidance', 'peaceful', 'Patthar ke neeche jal ki dhwani hai. Ek mohar tumhara intezaar kar rahi hai.', 'पत्थर के नीचे जल की ध्वनि है। एक मोहर तुम्हारा इंतज़ार कर रही है।'),
  room_archive: cue('room_archive', 'narrator', 'peaceful', 'Har pankti ke peeche kisi yatri ki yaad hai.', 'हर पंक्ति के पीछे किसी यात्री की याद है।'),
  room_falls: cue('room_falls', 'narrator', 'peaceful', 'Jharne ke peeche ki deewaar par Lakshman ke haath ka nishaan hai.', 'झरने के पीछे की दीवार पर लक्ष्मण के हाथ का निशान है।'),
  room_shrine: cue('room_shrine', 'divine_guidance', 'peaceful', 'Bujhe hue deep mein bhi kisi ki prarthana baaki hai.', 'बुझे हुए दीप में भी किसी की प्रार्थना बाकी है।'),
  room_prism: cue('room_prism', 'puzzle_narrator', 'mysterious', 'Ek hi kiran hai, par har darpan mein uske anek roop hain.', 'एक ही किरण है, पर हर दर्पण में उसके अनेक रूप हैं।'),
  room_roost: cue('room_roost', 'mythology_narrator', 'peaceful', 'Mayuraksha, is kahani ka kalpit rakshak, bhatke hue logon ko apni yaadon mein rok leta hai.', 'मयूराक्ष, इस कहानी का कल्पित रक्षक, भटके हुए लोगों को अपनी यादों में रोक लेता है।'),
  room_memory: cue('room_memory', 'mythology_narrator', 'peaceful', 'Vishwamitra ke saath guzare din. Is kalpit smriti mein dono bhai nadi ka geet sunte hain.', 'विश्वामित्र के साथ गुज़ारे दिन। इस कल्पित स्मृति में दोनों भाई नदी का गीत सुनते हैं।'),
  film_court: cue('film_court', 'narrator', 'authoritative', 'Bahut samay pehle, Ayodhya nagari mein Maharaj Dasharath ka shasan tha. Unka rajya samriddhi aur dharma ka prateek tha.', 'बहुत समय पहले, अयोध्या नगरी में महाराज दशरथ का शासन था। उनका राज्य समृद्धि और धर्म का प्रतीक था।'),
  film_sons: cue('film_sons', 'narrator', 'peaceful', 'Unke chaar putra the — Ram, Bharat, Lakshman aur Shatrughna. Shri Ram apni maryada ke liye jaane jaate the.', 'उनके चार पुत्र थे, राम, भरत, लक्ष्मण और शत्रुघ्न। श्री राम अपनी मर्यादा के लिए जाने जाते थे।'),
  film_manthara: cue('film_manthara', 'narrator', 'concerned', 'Manthara ki baaton se Kaikeyi ka mann badal gaya.', 'मंथरा की बातों से कैकेयी का मन बदल गया।'),
  film_vows: cue('film_vows', 'kaikeyi', 'determined', 'Maharaj, aaj main aapse apne do vachan maangti hoon.', 'महाराज, आज मैं आपसे अपने दो वचन माँगती हूँ।'),
  film_king: cue('film_king', 'dasharath', 'concerned', 'Kaikeyi, tum kya maangna chahti ho?', 'कैकेयी, तुम क्या माँगना चाहती हो?'),
  film_exile: cue('film_exile', 'kaikeyi', 'authoritative', 'Bharat ka rajyabhishek, aur Ram ke liye chaudah varsh ka vanvas.', 'भरत का राज्याभिषेक, और राम के लिए चौदह वर्ष का वनवास।'),
  film_grief: cue('film_grief', 'dasharath', 'sad', 'Ram ke bina… main kaise jee paunga?', 'राम के बिना, मैं कैसे जी पाऊँगा?'),
  film_duty: cue('film_duty', 'rama', 'determined', 'Pitashri, aapke vachan ki raksha karna mera kartavya hai.', 'पिताश्री, आपके वचन की रक्षा करना मेरा कर्तव्य है।'),
  film_sita: cue('film_sita', 'sita', 'determined', 'Prabhu, main bhi aapke saath vanvas jaungi.', 'प्रभु, मैं भी आपके साथ वनवास जाऊँगी।'),
  film_brother: cue('film_brother', 'lakshman', 'determined', 'Bhaiya, main bhi aapke saath chalunga.', 'भैया, मैं भी आपके साथ चलूँगा।'),
  film_road: cue('film_road', 'narrator', 'peaceful', 'Ayodhya se door, vanon mein unki ek aisi yatra shuru hui jo yugon tak yaad rakhi jayegi.', 'अयोध्या से दूर, वनों में उनकी एक ऐसी यात्रा शुरू हुई जो युगों तक याद रखी जाएगी।'),
  film_title: cue('film_title', 'narrator', 'authoritative', 'Yeh kahani hai kartavya, tyag, sahas aur dharma ki.', 'यह कहानी है कर्तव्य, त्याग, साहस और धर्म की।'),
  dial_clue: cue('dial_clue', 'puzzle_narrator', 'mysterious', 'In pattharon mein ek din chhupa hai. Deewaar par uski kahani dekhiye.', 'इन पत्थरों में एक दिन छुपा है। दीवार पर उसकी कहानी देखिए।'),
  dial_hint: cue('dial_hint', 'puzzle_narrator', 'peaceful', 'Ek patthar ghumane se uske daayen wala bhi ghoomta hai.', 'एक पत्थर घुमाने से उसके दाएँ वाला भी घूमता है।'),
  dial_answer: cue('dial_answer', 'puzzle_narrator', 'peaceful', 'Baayen se sooraj, kamal, phir chaand sajaaiye.', 'बाएँ से सूरज, कमल, फिर चाँद सजाइए।'),
  dial_done: cue('dial_done', 'divine_guidance', 'peaceful', 'Ab teenon deep jalaaiye.', 'अब तीनों दीप जलाइए।'),
  quest_joined: cue('quest_joined', 'quest_narrator', 'neutral', 'Lakshman ab aapke saath hain.', 'लक्ष्मण अब आपके साथ हैं।'),
  quest_mudra: cue('quest_mudra', 'quest_narrator', 'neutral', 'Dharma Mudra mili. Divya Drishti jaag uthi.', 'धर्म मुद्रा मिली। दिव्य दृष्टि जाग उठी।'),
  route_guide: cue('route_guide', 'lakshman', 'neutral', 'Hiran se purab, bargad ke nishaan dekhiye.', 'हिरन से पूरब, बरगद के निशान देखिए।'),
  route_visitedTemple: cue('route_visitedTemple', 'lakshman', 'neutral', 'Purab mein gufa ke upar chadhiyega.', 'पूरब में गुफा के ऊपर चढ़िएगा।'),
  route_dial: cue('route_dial', 'lakshman', 'neutral', 'Teenon patthar jodiyon mein ghoomte hain.', 'तीनों पत्थर जोड़ियों में घूमते हैं।'),
  route_templeOpen: cue('route_templeOpen', 'lakshman', 'neutral', 'Chitra mein bhor se shaam tak ka kram dekhiye.', 'चित्र में भोर से शाम तक का क्रम देखिए।'),
  route_mudra: cue('route_mudra', 'lakshman', 'neutral', 'Teen deepon ke neeche dwar par lautiye.', 'तीन दीपों के नीचे द्वार पर लौटिए।'),
  route_trace: cue('route_trace', 'lakshman', 'neutral', 'Van mein lautiye. Gufa mein pashchim ki do seedhiyan chadhiye.', 'वन में लौटिए। गुफा में पश्चिम की दो सीढ़ियाँ चढ़िए।'),
  route_beam: cue('route_beam', 'lakshman', 'neutral', 'Jharne ke paar upar wale darpan tak chadhiye.', 'झरने के पार ऊपर वाले दर्पण तक चढ़िए।'),
  route_freed: cue('route_freed', 'lakshman', 'neutral', 'Pashchim ki chattan par pankh mein uttar hai.', 'पश्चिम की चट्टान पर पंख में उत्तर है।'),
  route_joined: cue('route_joined', 'lakshman', 'neutral', 'Maidan ke paar mujhse miliye.', 'मैदान के पार मुझसे मिलिए।'),
  route_home: cue('route_home', 'lakshman', 'neutral', 'Sabha se purab ka dwar lijiye.', 'सभा से पूरब का द्वार लीजिए।'),
  route_bond: cue('route_bond', 'lakshman', 'neutral', 'Purab ki ghantiyon ke paas mujhe doosri ghanti bajaane ko kahiye.', 'पूरब की घंटियों के पास मुझे दूसरी घंटी बजाने को कहिए।'),
  route_hidden: cue('route_hidden', 'lakshman', 'neutral', 'Mudra milne par jharne ke paas Divya Drishti ka prayog kijiye.', 'मुद्रा मिलने पर झरने के पास दिव्य दृष्टि का प्रयोग कीजिए।'),
  route_shrineWall: cue('route_shrineWall', 'lakshman', 'neutral', 'Pashchim ke deep ke neeche deewaar padhiye.', 'पश्चिम के दीप के नीचे दीवार पढ़िए।'),
  route_wicks: cue('route_wicks', 'lakshman', 'neutral', 'Mandir ke chitra ka kram ulat dijiye.', 'मंदिर के चित्र का क्रम उलट दीजिए।'),
  route_votive: cue('route_votive', 'lakshman', 'neutral', 'Vedi purab ki lau ke neeche hai.', 'वेदी पूरब की लौ के नीचे है।'),
  route_basket: cue('route_basket', 'lakshman', 'neutral', 'Sita bhabhi se purab dekhiye.', 'सीता भाभी से पूरब देखिए।'),
  route_ashLeaf: cue('route_ashLeaf', 'lakshman', 'neutral', 'Tokri ke upar chadhiye.', 'टोकरी के ऊपर चढ़िए।'),
  route_riverLeaf: cue('route_riverLeaf', 'lakshman', 'neutral', 'Rishi ke upar kaai wali do chattanein chadhiye.', 'ऋषि के ऊपर काई वाली दो चट्टानें चढ़िए।'),
  route_caveLeaf: cue('route_caveLeaf', 'lakshman', 'neutral', 'Girte jal ke upar purab ki chattan par dekhiye.', 'गिरते जल के ऊपर पूरब की चट्टान पर देखिए।'),
  route_supplied: cue('route_supplied', 'lakshman', 'neutral', 'Aangan mein Sita bhabhi se baat kijiye.', 'आँगन में सीता भाभी से बात कीजिए।'),
  route_leafA: cue('route_leafA', 'lakshman', 'neutral', 'Pashchim ki oonchi chattan par dekhiye.', 'पश्चिम की ऊँची चट्टान पर देखिए।'),
  route_leafB: cue('route_leafB', 'lakshman', 'neutral', 'Purab mein zameen par dekhiye.', 'पूरब में ज़मीन पर देखिए।'),
  route_book: cue('route_book', 'lakshman', 'neutral', 'Mudra ke upar dono panne jodiye.', 'मुद्रा के ऊपर दोनों पन्ने जोड़िए।'),
  route_archiveGift: cue('route_archiveGift', 'lakshman', 'neutral', 'Gupt kaksh ke upar dekhiye.', 'गुप्त कक्ष के ऊपर देखिए।'),
  route_atri: cue('route_atri', 'lakshman', 'neutral', 'Atri se phir miliye. Hirnon ke liye jal bachaaiye.', 'अत्रि से फिर मिलिए। हिरनों के लिए जल बचाइए।'),
  route_tones: cue('route_tones', 'lakshman', 'neutral', 'Pehle baayen, phir daayen, phir beech mein chadhiye.', 'पहले बाएँ, फिर दाएँ, फिर बीच में चढ़िए।'),
  route_vayu: cue('route_vayu', 'lakshman', 'neutral', 'Antim shaakh ke neeche guru se miliye.', 'अंतिम शाख के नीचे गुरु से मिलिए।'),
  sample_ravana: cue('sample_ravana', 'ravana', 'authoritative', 'Lanka ka nirnay main khud lunga.', 'लंका का निर्णय मैं खुद लूँगा।'),
  sample_kaushalya: cue('sample_kaushalya', 'kaushalya', 'peaceful', 'Putra, mera aashirvaad sada tumhare saath hai.', 'पुत्र, मेरा आशीर्वाद सदा तुम्हारे साथ है।'),
  sample_sumitra: cue('sample_sumitra', 'sumitra', 'peaceful', 'Dhairya rakho, beta. Tum akele nahin ho.', 'धैर्य रखो, बेटा। तुम अकेले नहीं हो।'),
  sample_bharat: cue('sample_bharat', 'bharat', 'sad', 'Bhaiya, Ayodhya aapki raah dekh rahi hai.', 'भैया, अयोध्या आपकी राह देख रही है।'),
  sample_shatrughna: cue('sample_shatrughna', 'shatrughna', 'determined', 'Main abhi sandesh lekar chalta hoon.', 'मैं अभी संदेश लेकर चलता हूँ।'),
  sample_manthara: cue('sample_manthara', 'manthara', 'mysterious', 'Maharani, ek baar phir soch lijiye.', 'महारानी, एक बार फिर सोच लीजिए।'),
  sample_hanuman: cue('sample_hanuman', 'hanuman', 'devotional', 'Prabhu, mujhe apni seva ka avsar dijiye.', 'प्रभु, मुझे अपनी सेवा का अवसर दीजिए।'),
  sample_meghnad: cue('sample_meghnad', 'meghnad', 'mysterious', 'Aakash mein ye sanket maine pehle bhi dekha hai.', 'आकाश में ये संकेत मैंने पहले भी देखा है।'),
  sample_kumbhakarna: cue('sample_kumbhakarna', 'kumbhakarna', 'authoritative', 'Bhrata, meri baat bhi sun lijiye.', 'भ्राता, मेरी बात भी सुन लीजिए।'),
  sample_shurpanakha: cue('sample_shurpanakha', 'shurpanakha', 'surprised', 'Is van mein aaj kaun aaya hai?', 'इस वन में आज कौन आया है?'),
}
export const manifest: Record<string, Line> = lines
export const routeHints: Record<string, Line> = Object.fromEntries(
  Object.values(lines).filter(l => l.id.startsWith('route_')).map(l => [l.id.slice(6), l]),
)

