import type Phaser from 'phaser'
import type {Line} from '../story'
import {tell} from '../story'
import {chime} from './audio'
import {useGame} from '../../store/game'

export const encounters:Record<number,{name:string,title:string,line:Line}>={
 25:{name:'KUMBHAKARNA · कुम्भकर्ण',title:'The awakened giant',line:['Long cycles of sleep held Kumbhakarna. A giant of extraordinary strength, he saw Ravana’s error, yet chose loyalty to his brother.','कुम्भकर्ण लंबी निद्रा में बँधे थे। अपार बल के स्वामी ने रावण की भूल देखी, फिर भी भाई का साथ चुना।']},
 26:{name:'MEGHNAD · मेघनाद',title:'Master of Maya',line:['Ravana’s son earned the name Indrajit by overcoming Indra. His knowledge of Maya could hide an entire court.','इंद्र को परास्त कर रावण के पुत्र मेघनाद इंद्रजीत कहलाए। उनकी माया पूरा प्रांगण छिपा सकती थी।']},
 28:{name:'INDRAJIT · इंद्रजीत',title:'Son of Lanka',line:['Meghnad stood between Lakshman and the city. Each had come to stand beside his family.','लक्ष्मण और नगर के बीच मेघनाद थे। दोनों अपने परिवार का साथ देने आए थे।']},
 29:{name:'RAVANA · रावण',title:'King of Lanka',line:['Ravana was a scholar, a king and a devotee of Shiva. Even his great learning could not turn him from pride.','रावण विद्वान, नरेश और शिवभक्त थे। इतना ज्ञान भी उन्हें अहंकार से दूर न कर सका।']},
 7:{name:'KHARA   ·   खर',title:'Commander of Janasthana',line:['Khara commanded the Rakshasas of Janasthana. He answered his sister’s anguish with fury, calling the shadows to his side.','जनस्थान के राक्षसों का सेनापति खर बहन की पीड़ा से क्रोधित हुआ। उसने छायाओं को बुलाया।']},
 8:{name:'DUSHANA   ·   दूषण',title:'Keeper of the turning seals',line:['Dushana led warriors beside Khara. Here his magic folds the air into two streams of light.','दूषण ने खर के साथ सेना का नेतृत्व किया। यहाँ उसकी माया हवा को प्रकाश की दो धाराओं में बाँटती है।']},
 9:{name:'MARICHA   ·   मारीच',title:'The borrowed form',line:['Maricha feared Ram, yet feared Ravana too. Taking the shape of a golden deer, he drew Ram away from home.','मारीच राम से डरता था और रावण से भी। स्वर्ण मृग बनकर वह राम को घर से दूर ले गया।']}
}
export class EncounterDirector{
 private shown=false
 private illusions:Phaser.GameObjects.Container[]=[]
 constructor(private scene:Phaser.Scene,private stage:number){
  if(stage===9||stage===5){
   for(const x of stage===9?[740,1190,2010,910,1750]:[520,960,1410]){
    const g=scene.add.graphics()
    if(stage===9){
     g.fillStyle(0xffcc50).fillEllipse(0,0,33,15).fillCircle(19,-16,6).fillTriangle(7,0,18,-19,21,-13)
     g.lineStyle(2,0xffdd73)
     for(const i of [-1,1])g.lineBetween(12*i,0,16*i,17).lineBetween(18,-18,14+i*6,-31)
     g.fillStyle(0xfffaac).fillCircle(-7,-2,2).fillCircle(2,3,2)
    }else g.fillStyle(0xffb75c).fillCircle(0,0,6).fillRect(-10,6,20,4).fillRect(-2,10,4,17)
    const echo=scene.add.container(x,145,[g]).setDepth(5)
    scene.tweens.add({targets:echo,y:135,duration:620,yoyo:true,repeat:-1})
    this.illusions.push(echo)
   }
  }
 }
 update(x:number,visible:boolean){
  this.illusions.forEach((e,i)=>e.setAlpha(visible?(this.stage===9&&i<3?1:0):.55))
  const entry=encounters[this.stage]
  if(this.shown||!entry||x<(this.stage===9?470:1660))return
  this.shown=true
  tell(entry.line,true)
  const c=this.scene.cameras.main
  c.flash(390,103,62,13)
  const label=this.scene.add.text(288,90,entry.name+'\n'+entry.title,{font:'bold 15px Georgia',align:'center',color:'#ffe2a2',backgroundColor:'#261225e0',padding:{x:20,y:6}}).setScrollFactor(0).setOrigin(.5).setDepth(13)
  this.scene.tweens.add({targets:label,y:77,alpha:0,delay:2400,duration:800,onComplete:()=>label.destroy()})
  chime('gate')
  useGame.setState({encounter:true})
 }
}

export const modes={
 Katha:{hurt:.65,recovery:1.35,regen:15},
 Yoddha:{hurt:1,recovery:1,regen:10},
 Mahaveer:{hurt:1.15,recovery:.84,regen:7}
}
