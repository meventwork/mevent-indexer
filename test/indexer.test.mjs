import test from 'node:test';import assert from 'node:assert/strict';import {fetchLogs} from '../src/indexer.mjs';
const opts={url:'https://rpc.example.invalid',chainId:1n,from:10n,to:11n};const log={blockNumber:'0xa',logIndex:'0x0',blockHash:'0x'+'11'.repeat(32),transactionHash:'0x'+'22'.repeat(32),address:'0x'+'33'.repeat(20),data:'0x',topics:[],removed:false};
const mock=(id='0x1',logs=[log])=>async(url,request)=>{const {method}=JSON.parse(request.body);return Response.json({jsonrpc:'2.0',id:1,result:method==='eth_chainId'?id:logs})};
test('fetches bounded logs and marks them unauthenticated',async()=>{const r=await fetchLogs(opts,mock());assert.equal(r.authenticated,false);assert.equal(r.logs.length,1)});
test('rejects wrong network',async()=>assert.rejects(fetchLogs(opts,mock('0x2')),/Chain ID mismatch/));
test('rejects out-of-range and removed events',async()=>{await assert.rejects(fetchLogs(opts,mock('0x1',[{...log,blockNumber:'0xc'}])));await assert.rejects(fetchLogs(opts,mock('0x1',[{...log,removed:true}])));});
test('rejects oversized ranges before requests',async()=>assert.rejects(fetchLogs({...opts,to:10000n},()=>{throw new Error('must not call RPC')}),/block range/));