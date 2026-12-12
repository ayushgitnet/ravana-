import {describe,it,expect} from 'vitest'
import {stages} from '../game/levels/stages'
import {chapters,prologue} from '../game/story'
import {newRun,parseRun,advanceRun,gateReady} from '../game/systems/save'
import {lampHint,unlocked} from '../game/systems/exploration'

describe('epic campaign',()=>{
 it('provides a bilingual prologue and a route with supported objectives for each chapter',()=>{
  expect(prologue.length*9).toBe(108)
  expect(stages).toHaveLength(30)
  expect(chapters).toHaveLength(stages.length)
  stages.forEach((s,i)=>{
   expect(s.lamps.length).toBeGreaterThan(0)
   for(const l of s.lamps){
    const support=l.y===254?s.ground:s.ledges.filter(t=>t[2]===l.y)
    expect(support.some(([a,b])=>a<=l.x&&l.x<=b),i+' '+l.id).toBe(true)
   }
   for(const list of [s.motes,s.lamps,s.enemies]){
    expect(new Set(list.map(m=>m.id)).size).toBe(list.length)
   }
   for(const line of Object.values(chapters[i]).filter(Array.isArray)){
    if(typeof line[0]==='string')expect(line[1]).toBeTruthy()
   }
  })
 })
 it('rejects out-of-order signs and checks active blessings',()=>{
  const run={...newRun(),accepted:true,stage:1}
  expect(lampHint(run,'watch',[])).toBeTruthy()
  expect(lampHint({...run,lamps:['cascade']},'watch',[])).toBeUndefined()
  expect(lampHint({...run,stage:2},'sanctum',[])).toBeTruthy()
  expect(lampHint({...run,stage:2},'sanctum',[0,0,0,0,0,0,1])).toBeUndefined()
  expect(unlocked({...run,stage:12},7)).toBe(false)
  expect(unlocked({...run,stage:13},7)).toBe(true)
 })
 it('migrates the original ending to Agastya without losing progress',()=>{
  const old={...newRun(),stage:2,lamps:stages[2].lamps.map(l=>l.id),defeated:stages[2].enemies.map(e=>e.id),bankedXp:500}
  expect(gateReady(old)).toBe(true)
  expect(parseRun(JSON.stringify({...old,completed:true}))).toEqual(advanceRun(old))
 })
 it('supports each authored sequence when the requirements are met',()=>{
  stages.forEach((s,stage)=>{
   const run={...newRun(),accepted:true,stage,sight:true,shrine:true,motes:s.motes.map(m=>m.id)}
   for(const lamp of s.lamps){
    expect(lampHint(run,lamp.id,Array(8).fill(5000))).toBeUndefined()
    run.lamps.push(lamp.id)
   }
  })
 })
})
