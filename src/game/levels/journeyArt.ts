import type Phaser from 'phaser'
import type {Player} from '../entities/Player'
import {search} from './search'
import {useGame} from '../../store/game'

export class JourneyArt{
 small=false
 private figure:Phaser.GameObjects.Graphics
 constructor(private scene:Phaser.Scene,private stage:number,private hero:Player){
  this.figure=scene.add.graphics().setDepth(6)
  if(stage<10)return
  const sky=scene.add.graphics().setScrollFactor(.25,0).setDepth(1)
  if([16,17,18,21,22].includes(stage)){
   sky.fillGradientStyle(0x152b52,0x152b52,0xffc187,0xffc187).fillRect(0,0,1200,205)
   sky.fillStyle(0xffe3a3).fillCircle(460,147,44)
   sky.fillStyle(0x246580).fillRect(0,204,1200,76)
   for(let i=0;i<120;i++)sky.fillStyle(0xfce3aa,.35).fillRect(i*79%1200,207+i*17%70,20,1)
  }
  if([14,15,27].includes(stage)){
   sky.fillGradientStyle(0x293b5e,0x293b5e,0xe5b294,0xe5b294).fillRect(0,0,1200,280)
   sky.fillStyle(0xffebb6).fillCircle(375,92,48)
   for(let i=0;i<14;i++){
    const x=i*102,y=42+i*83%92
    sky.fillStyle(i%2?0x33454c:0x465568).fillTriangle(x-184,278,x,y,x+146,278)
    sky.fillStyle(0x243442,.58).fillTriangle(x-56,278,x,y,x+146,278)
    for(let k=0;k<11;k++){
     const a=(k-6)*5,b=19+Math.abs(a)*.92
     sky.fillStyle(k%2?0xdee3ee:0xb9bdcc).fillTriangle(x,y,x+a,y+b,x+a+8,y+b+8)
     sky.fillStyle(0x93a6b2,.3).fillTriangle(x+a,y+b,x+a*2,y+b+70,x+a+4,y+b)
    }
   }
  }
  if([14,15,27].includes(stage)){
    for(let i=0;i<165;i++){
     const x=i*8,y=220+18*Math.sin(i/9)
     sky.fillStyle(0x14292e,.85).fillTriangle(x-15,279,x,y-i%21,x+15,279)
    }
  }
  search[stage-10].sites.forEach(([trial,x,y],i)=>{
   const icon={spark:'✧',ward:'◈',wind:'≋',fire:'✹',water:'❀',light:'☀',sight:'◉',friend:'✦',stone:'▰',listen:'♪',small:'↘',ring:'○',herb:'✤'}[trial]
   scene.add.text(x,y-42,(i+1)+' '+icon,{font:'bold 14px Georgia',color:'#ffea98',stroke:'#372036',strokeThickness:3}).setOrigin(.5).setDepth(5)
  })
  if(stage===11){
   const g=scene.add.graphics().setDepth(2)
   g.fillStyle(0x542840).fillEllipse(1160,180,115,110).fillRoundedRect(920,174,480,23,10)
   g.fillStyle(0xeabc68).fillEllipse(1160,166,45,18).fillEllipse(1160,204,50,17)
   g.fillStyle(0x2b1820).fillCircle(1160,166,7)
  }
 }
 shrink(){
  this.small=true
  this.scene.time.delayedCall(3000,()=>this.small=false)
 }
 update(t:number,active:number[]){
  const g=this.figure.clear(),p=this.hero.sprite
  if(!this.hero.hanuman&&!active[7])return
  const move=Math.abs(p.body!.velocity.x)>10
  const stride=move?Math.sin(t/72)*7:0
  const s=this.small?.46:1
  g.setPosition(p.x+(this.hero.hanuman?0:-35),p.y+19).setScale(p.flipX?-s:s,s)
  g.lineStyle(3,0xeb9351).beginPath().moveTo(-4,-15).lineTo(-19,-12).lineTo(-25,-23).lineTo(-22,-32+stride).lineTo(-16,-31+stride).strokePath()
  for(const i of [-1,1]){
   g.lineStyle(5,0xba653e).lineBetween(i*4,-15,i*(4+stride),-2)
   g.lineStyle(5,0xe69c68).lineBetween(i*8,-28,i*(12-stride),-15)
  }
  g.fillStyle(0xdc8655).fillEllipse(0,-25,19,22).fillCircle(1,-40,9)
  g.fillStyle(0xfad9a0).fillEllipse(6,-37,14,9)
  g.fillStyle(0x25131b).fillCircle(5,-42,1.6).fillCircle(12,-38,1)
  g.fillStyle(0xe4402d).fillTriangle(-9,-21,10,-21,0,-10).fillTriangle(-8,-29,9,-20,10,-26)
  g.fillStyle(0xffc342).fillTriangle(-10,-45,0,-58,10,-45).fillRect(-10,-46,20,3).fillRect(-10,-21,20,3)
  if(this.stage===18)g.fillStyle(0x230d33,.65).fillEllipse(0,248-p.y,42,9)
  if(useGame.getState().run.stage===27)g.fillStyle(0x7dff91).fillCircle(-14,-20,4)
 }
}
