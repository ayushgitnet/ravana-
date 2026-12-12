import {search} from './levels/search'
import {books} from './levels/janasthana'
import {useGame} from '../store/game'

export type Line = readonly [string,string]
export const prologue:Line[] = [
 ['In the sacred kingdom of Ayodhya lived a prince whose courage was guided not by ambition, but by Dharma.','पावन अयोध्या में एक राजकुमार थे जिनके साहस को महत्वाकांक्षा नहीं, धर्म दिशा देता था।'],
 ['Dasharatha watched his son Ram beside Sita and Lakshman. Tomorrow, the king would entrust Ayodhya to Ram.','दशरथ ने राम के संग सीता और लक्ष्मण को देखा। कल वे अयोध्या का दायित्व राम को सौंपने वाले थे।'],
 ['But Manthara whispered a fear into Queen Kaikeyi’s heart. What place would remain for her son Bharata?','मंथरा ने रानी कैकेयी के मन में भय जगाया। उनके पुत्र भरत का भविष्य क्या होगा?'],
 ['Kaikeyi called upon two boons the king had promised. Let Bharata be crowned. Let Ram live in exile for fourteen years.','कैकेयी ने राजा से अपने दो वर माँगे। भरत का राज्याभिषेक हो और राम को चौदह वर्ष का वनवास मिले।'],
 ['Dasharatha bowed his head in grief. Ram quietly laid aside the crown. His father’s word would stand.','दशरथ ने दुःख से सिर झुका लिया। राम ने चुपचाप मुकुट रख दिया। पिता का वचन अवश्य पूरा होगा।'],
 ['Sita chose the forest beside Ram. Lakshman too stepped forward, ready to share every mile of the journey.','सीता ने राम के संग वन जाना चुना। यात्रा के हर पग पर साथ देने लक्ष्मण भी आगे बढ़े।'],
 ['The people walked with them until the towers faded. Even then, a few lamps followed through the dusk.','नगरवासी उनके साथ चलते रहे। महल ओझल हो गए, फिर भी साँझ में कुछ दीप उनके पीछे चलते रहे।'],
 ['Years passed. In Dandakaranya, smoke from the hermitages curled through the branches of ancient trees.','वर्ष बीते। दंडकारण्य में पुराने वृक्षों की शाखाओं के बीच आश्रमों का धुआँ उठता था।'],
 ['The forests held ancient wisdom, forgotten secrets and forces that threatened the peace of those who lived there.','वन में प्राचीन ज्ञान और भूले हुए रहस्य थे। कुछ शक्तियाँ वनवासियों की शांति भी भंग कर रही थीं।'],
 ['At night, Rakshasas moved among the trees. One by one, the lamps along the river went dark.','रात में वृक्षों के बीच राक्षस घूमते थे। नदी किनारे एक के बाद एक सारे दीप बुझ गए।'],
 ['At dawn a sage called to the brothers. Our people are lost beyond the river. Will you light their way home?','भोर में एक ऋषि ने दोनों भाइयों को पुकारा। हमारे लोग नदी के पार भटक गए हैं। क्या आप उनका मार्ग रोशन करेंगे?'],
 ['CHAPTER I — THE PATH OF DHARMA','अध्याय १ — धर्म का पथ']
]
export const chapters: {speaker?:Line,title:Line, request:Line, hint:Line, end:Line}[] = [
 {title:['Arrival in Dandakaranya','दंडकारण्य में प्रवेश'],request:['Our children know the way by three lamps. Light them and clear the shadows before night falls.','हमारे बच्चे तीन दीपों से राह पहचानते हैं। रात से पहले दीप जलाकर छाया दूर करें।'],hint:['Rest at the shrine. Hold jump to reach the high lamp between the fords.','देवस्थान पर विश्राम करें। ऊँचे दीप के लिए कूदने की कुंजी दबाए रखें।'],end:['Across the ford, a child answered with a lamp of her own. But the ashram stood empty.','उस पार एक बच्ची ने दीप जलाया। पर आश्रम खाली था।']},
 {title:['The Forgotten Ashram','विस्मृत आश्रम'],request:['The keeper left two signs. Follow the sun before the moon to wake the ashram.','रक्षक ने दो संकेत छोड़े। आश्रम जगाने के लिए पहले सूर्य फिर चंद्र का अनुसरण करें।'],hint:['Find the sun above the first crossing and the moon high beyond the last.','पहले घाट के आगे ऊपर सूर्य और अंतिम घाट के पार ऊपर चंद्र खोजें।'],end:['By lamplight a warning appeared on the wall. The road ahead wears a borrowed face.','दीप जलते ही दीवार पर चेतावनी उभरी। आगे राह ने भेष बदला है।']},
 {title:['The Forest of Maya','माया का वन'],request:['Maya hides the upper path. Bring a spark from the first crossing and I will share the gift of sight.','माया ने ऊपरी राह छिपा दी है। पहले घाट से ज्योति लाएँ, मैं दिव्य दृष्टि दूँगा।'],hint:['Return with a golden spark. Use Divya Drishti at the high lamp.','स्वर्ण ज्योति लेकर लौटें। ऊँचे दीप पर दिव्य दृष्टि का प्रयोग करें।'],end:['The veil lifted. Through the trees the brothers saw the smoke of another hermitage.','माया हटी। वृक्षों के पार भाइयों को एक और आश्रम का धुआँ दिखा।']},
 ...books,...search
]
export const local = (line:Line)=>line[useGame.getState().settings.language==='hi'?1:0]
export const events = {
 herb:['A healing herb grows where the water meets stone.','जल और पत्थर के बीच एक औषधि उगी है।'],
 spark:['Lakshman caught a glimmer in the branches. Other paths lie above us, brother.','लक्ष्मण को शाखाओं में चमक दिखी। भैया, ऊपर भी राह है।'],
 crossing:['The river carried a faint sound of bells from the far bank.','दूर किनारे से नदी के साथ घंटियों की ध्वनि आई।'],
 guardian:['A guardian of Maya waits beneath the last arch. Watch for the glow before it strikes.','अंतिम द्वार पर माया का प्रहरी है। उसकी चमक पर ध्यान दो।'],
 sight:['Divya Drishti awakens. Hold Q and choose the eye to reveal the path.','दिव्य दृष्टि जागी। Q दबाए रखें और राह देखने के लिए नेत्र चुनें।']
} satisfies Record<string,Line>
export function speak(line:Line) {
 const {settings}=useGame.getState()
 const synth=window.speechSynthesis
 if(!synth)return
 synth.cancel()
 if(!settings.voice)return
 const hi=settings.language==='hi'
 const voice=synth.getVoices().find(v=>v.lang.startsWith(hi?'hi':'en'))
 if(!voice && hi && synth.getVoices().length)return
 const u=new SpeechSynthesisUtterance(local(line))
 u.lang=hi?'hi-IN':'en-IN'
 if(voice)u.voice=voice
 u.volume=settings.voice
 synth.speak(u)
}
export function tell(line:Line,priority=false){
 const s=useGame.getState()
 if(!priority && s.queue.includes(line))return
 useGame.setState({queue:priority?[line]:[...s.queue,line].slice(0,3)})
}
