import test from 'node:test';import assert from 'node:assert/strict';
const base='http://localhost:5000';
test('health endpoint responds',async()=>{const r=await fetch(`${base}/api/health`);assert.equal(r.status,200);const data=await r.json();assert.equal(data.status,'ok')});
test('protected services endpoint rejects anonymous requests',async()=>{const r=await fetch(`${base}/api/services`);assert.equal(r.status,401)});
test('unknown route returns JSON 404',async()=>{const r=await fetch(`${base}/api/not-a-route`);assert.equal(r.status,404);const data=await r.json();assert.match(data.message,/Route not found/)});
