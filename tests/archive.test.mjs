import test from 'node:test'
import assert from 'node:assert/strict'
import { archive, link, parse, dateLabel } from '../src/archive.mjs'
import { routeCopy, reload, checkRain, leaders, meter, merge, slots } from '../src/rules.mjs'

const answers = [
  ['pack', 'pull'], ['stop', 'gap'], ['East', 'West'], [6, 12],
  ['merge','conflict'], [true,false], ['keep','ask']
]
test('The seven displayed comparisons have fourteen distinct addresses', () => {
  const routes = new Set()
  assert.equal(archive.length, 7)
  archive.forEach(({index,faces},i)=>{
    assert.equal(index, i)
    assert.deepEqual(faces.map(f=>f.result),answers[i])
    faces.forEach((_,side)=>{
      const hash=link(i,side)
      routes.add(hash)
      assert.deepEqual(parse(hash),{index:i,side})
    })
  })
  assert.equal(routes.size, 14)
  for (const bad of ['#nonsense','#book-x','', '#<html>']) assert.deepEqual(parse(bad),{index:0,side:0})
})
test('Each example cites a precise public snapshot, in reverse Korea date order',()=>{
  let last='2027-01-01'
  for(const page of archive) {
    assert.match(page.date,/^2026-\d\d-\d\d$/)
    assert.ok(page.date < last)
    assert.match(dateLabel(page.date),/^\d\d [A-Z]{3}$/)
    assert.match(page.source,/^https:\/\/github\.com\/HyunsikParker\/[a-z-]+\/blob\/[a-f0-9]{40}\/README\.md#L\d+-L\d+$/)
    last=page.date
  }
})
test('Book decisions need one matching copy, not just a title',()=>{
  const first={id:'430821',state:'active'}
  assert.equal(routeCopy('430821',[first]),'pack')
  assert.equal(routeCopy('430812',[first]),'check')
  assert.equal(routeCopy('430821',[first, first]),'check')
})
test('A missing reading gets an entire slot',()=>{
  for(const f of archive[1].faces) {
    const order=slots(f.values)
    assert.equal(order.length,5)
    assert.equal(order[2],f.result)
    assert.equal(order[3],'motion')
  }
  assert.throws(()=>slots([undefined]),RangeError)
})
test('The same overall pass counts permit two opposite pairs of rates',()=>{
  archive[2].faces.forEach(({ rows, result })=>{
    assert.ok(rows.every(x=>x.leader===result))
    for (const [k,passes] of [['east',13], ['west',11]]) {
      assert.equal(rows[0][k][0]+rows[1][k][0],passes)
      assert.equal(rows[0][k][1]+rows[1][k][1],20)
    }
  })
  assert.throws(()=>leaders([20,13,5,6],[20,11,15,8]),RangeError)
})
test('Two feasible schedules attain the bounds with a 6 kW cap',()=>{
  for (const f of archive[3].faces) {
    assert.deepEqual(f.possible,[6,12])
    assert.equal(f.total,18)
    assert.equal(f.after, f.result)
  }
  assert.throws(()=>meter([5,7,3,3],6,2), RangeError)
})
test('Three-way merge can distinguish seven and eight as the base',()=>{
  assert.deepEqual(merge(7,7,9),{kind:'merge',value:9})
  assert.deepEqual(merge(8,7,9),{kind:'conflict',value:null})
})
test('Failed writes retain the old value',()=>{
  assert.equal(reload(false,true,false),false)
  assert.equal(reload(false,true,true),true)
})
test('Rain is a review prompt, including exactly 20 mm',()=>{
  assert.equal(checkRain(true,19),'keep')
  assert.equal(checkRain(true,20),'ask')
  assert.equal(checkRain(true,null),'unavailable')
})
