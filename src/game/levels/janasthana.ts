import type {Stage} from './stages'
import type {EnemyKind} from '../config/rakshasas'
import type {chapters,Line} from '../story'

type Book=typeof chapters[number]&{speaker:Line}
export const books:Book[]=[
 {title:['The Wisdom of Agastya','अगस्त्य का ज्ञान'],speaker:['Maharishi Agastya','महर्षि अगस्त्य'],
 request:['Ram, a gift is a trust. Call water at the blue seal and fire at the amber one.','राम, उपहार एक दायित्व है। नीली मुद्रा पर जल और सुनहरी पर अग्नि जगाएँ।'],
 hint:['Collect a spark. Cast Varuna at the lower seal, then Agni on the terrace.','ज्योति लें। नीचे वरुण और फिर छत पर अग्नि का प्रयोग करें।'],
 end:['Agastya entrusted Ram with celestial gifts and pointed out a quiet bend of the Godavari.','अगस्त्य ने राम को दिव्य उपहार दिए और गोदावरी का एक शांत तट दिखाया।']},
 {title:['Panchavati','पंचवटी'],speaker:['Mata Sita','माता सीता'],
 request:['Let us make a home where travellers can rest. Gather three sparks for our hearth.','चलो ऐसा घर बनाएँ जहाँ पथिक ठहर सकें। चूल्हे के लिए तीन ज्योतियाँ लाएँ।'],
 hint:['Explore the branches. The highest spark is optional. Gather all four for extra experience.','शाखाओं में खोजें। सबसे ऊँची ज्योति वैकल्पिक है। चारों से अतिरिक्त अनुभव मिलेगा।'],
 end:['For a season the little home knew only birdsong. Then a stranger appeared among the trees.','एक ऋतु तक कुटिया में केवल पक्षियों का गीत था। फिर पेड़ों के बीच एक अनजान आकृति दिखी।']},
 {title:['Shurpanakha','शूर्पणखा'],speaker:['Lakshman','लक्ष्मण'],
 request:['Brother, Shurpanakha is sister to Ravana and Khara. Hurt has turned to anger. Khara and Dushana will hear of this.','भैया, शूर्पणखा रावण और खर की बहन हैं। पीड़ा क्रोध बनी है। खबर खर और दूषण तक जाएगी।'],
 hint:['Maya reflects the lamps. Reveal the true ones with Divya Drishti, starting in the east.','माया ने दीपों के प्रतिबिंब बनाए हैं। पूर्व से शुरू करके दिव्य दृष्टि से असली दीप खोजें।'],
 end:['Shurpanakha carried her grievance to Janasthana. Khara called his forces together.','शूर्पणखा अपनी व्यथा जनस्थान ले गईं। खर ने अपनी सेना बुलाई।']},
 {title:['The Darkness of Janasthana','जनस्थान का अंधकार'],speaker:['Forest keeper','वन रक्षक'],
 request:['Our sacred trees are fading. Carry one spark to each root before the ash settles.','पवित्र वृक्ष मुरझा रहे हैं। राख बैठने से पहले हर जड़ तक एक ज्योति पहुँचाएँ।'],
 hint:['One spark per shrine. Seek shelter under Kavach at the last root.','हर देवस्थान के लिए एक ज्योति। अंतिम जड़ पर कवच धारण करें।'],
 end:['The trees stirred. Their leaves whispered one name together. Khara.','वृक्ष जागे। पत्तों ने एक साथ एक नाम पुकारा। खर।']},
 {title:['Khara','खर'],speaker:['Lakshman','लक्ष्मण'],
 request:['The families are crossing behind us. Mark both banks so they can find the shallows.','परिवार हमारे पीछे नदी पार कर रहे हैं। उथला मार्ग दिखाने के लिए दोनों तटों पर संकेत करो।'],
 hint:['Mark the two banks. Watch for Khara’s second wave of low magic.','दोनों तटों पर दीप जलाएँ। खर की दूसरी लहर भूमि के पास से आएगी।'],
 end:['Khara fell. Beneath the ruined arch, three ancient seals began to turn.','खर गिरा। टूटे तोरण के नीचे तीन प्राचीन चिह्न घूमने लगे।']},
 {title:['Dushana','दूषण'],speaker:['Ashram keeper','आश्रम रक्षक'],
 request:['Dushana has bound the court with a circle of signs. Trace the sky from dawn to dusk.','दूषण ने आँगन को संकेतों से बाँधा है। भोर से साँझ तक आकाश का अनुसरण करो।'],
 hint:['Sun, lotus, crescent. Begin in the centre, return west, finish east.','सूर्य, कमल, चंद्र। मध्य से आरंभ करें, पश्चिम लौटें, फिर पूर्व जाएँ।'],
 end:['The seals opened. The inexhaustible quiver now renews its reserve. A golden light danced near Panchavati.','मुद्राएँ खुलीं। अब अक्षय तरकश स्वयं भरता रहेगा। पंचवटी के पास सुनहरी रोशनी नाची।']},
 {title:['The Golden Deer','स्वर्ण मृग'],speaker:['Mata Sita','माता सीता'],
 request:['Ram, look at the deer. Its coat catches every colour of the dawn. What creature can this be?','राम, उस हिरण को देखिए। उसके शरीर पर भोर के सारे रंग हैं। यह कैसा जीव है?'],
 hint:['Follow the real hoofprints with Divya Drishti. Ignore the pale reflections.','दिव्य दृष्टि से असली पदचिह्न खोजें। फीके प्रतिबिंब छोड़ दें।'],
 end:['Maricha’s cry carried Ram’s voice back to the hut. The deer had been a lure.','मारीच की पुकार राम के स्वर में कुटिया पहुँची। स्वर्ण मृग एक छल था।']}
]

export function route(tint:number,gaps:number[],terraces:number[][],seals:[string,number,number][],foes:[EnemyKind,number,string?][],sparks:number[][]):Stage{
 const ground:[number,number][]=[]
 let start=0
 for(const x of gaps){ground.push([start,x-80]);start=x+80}
 ground.push([start,2240])
 return {ground,tint,gate:2150,shrine:245,
  ledges:[...gaps.map((x):[number,number,number]=>[x-32,x+32,217]),...terraces.map(([x,y]):[number,number,number]=>[x-63,x+63,y])],
  lamps:seals.map(([id,x,y])=>({id,x,y})),
  enemies:foes.map(([kind,x,id])=>({kind,id:id??kind+x,x,patrol:[x-65,x+65]})),
  supplies:[{id:'cache',x:350}],gifts:[{id:'herb',kind:'heal',x:420,y:236}],
  motes:sparks.map(([x,y])=>({x,y:y-20,id:'spark'+x}))}
}
export const routes=[
 route(0xdcb990,[650,1540],[[880,190],[1070,132],[1250,182],[1840,185]],[['water',820,254],['fire',1840,185]],[['flying',1260]],[[393,254],[1070,132]]),
 route(0xffdfa1,[880,1700],[[530,190],[685,125],[1120,190],[1300,140],[1490,190],[1910,187]],[['home',2010,254]],[],[[530,190],[685,125],[1120,190],[1910,187]]),
 route(0xbb8adf,[520,1010,1570],[[745,183],[1200,190],[1370,125],[1810,190]],[['east',1810,190],['west',745,183]],[['maya',800],['maya',1320]],[[520,217],[1370,125],[1570,217]]),
 route(0x9081b0,[610,1110,1640],[[810,190],[950,125],[1300,190],[1850,190]],[['root',810,190],['bark',1410,254],['crown',1850,190]],[['armoured',825],['flying',1280],['elite',1470],['maya',1990]],[[610,217],[950,125],[1300,190],[1640,217]]),
 route(0xec9879,[720,1370],[[495,189],[990,188],[1190,134],[1640,190]],[['near',495,189],['far',990,188]],[['forest',480],['maya',999],['guardian',1890,'khara']],[[720,217],[1190,134],[1640,190]]),
 route(0xce83a3,[550,1460],[[770,188],[955,130],[1150,187],[1700,188]],[['sun',1150,187],['lotus',770,188],['moon',1700,188]],[['flying',860],['armoured',1280],['elite',1920,'dushana']],[[550,217],[955,130],[1460,217]]),
 route(0xfcdc87,[540,970,1430,1840],[[740,190],[1190,184],[1630,190],[2010,185]],[['print1',740,190],['print2',1190,184],['print3',2010,185]],[['maya',1200],['flying',1640]],[[540,217],[970,217],[1630,190],[1840,217]])
]
