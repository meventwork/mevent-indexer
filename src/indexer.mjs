const quantity=/^0x(?:0|[1-9a-f][0-9a-f]*)$/i;
const hex32=/^0x[0-9a-f]{64}$/i;
const addressPattern=/^0x[0-9a-f]{40}$/i;
const q=n=>'0x'+n.toString(16);
async function rpc(url,method,params,fetchImpl){const response=await fetchImpl(url,{method:'POST',redirect:'error',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params}),signal:AbortSignal.timeout(10000)});if(!response.ok)throw new Error('RPC HTTP failure');const reader=response.body?.getReader();if(!reader)throw new Error('Missing response body');const chunks=[];let size=0;try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>8*1024*1024){await reader.cancel();throw new Error('RPC response too large')}chunks.push(value)}}finally{reader.releaseLock()}const json=JSON.parse(Buffer.concat(chunks).toString('utf8'));if(json.jsonrpc!=='2.0'||json.id!==1||json.error||!Object.hasOwn(json,'result'))throw new Error('Invalid RPC response');return json.result}
export async function fetchLogs({url,chainId,from,to,address},fetchImpl=fetch){
 const endpoint=new URL(url);if(!['http:','https:'].includes(endpoint.protocol)||endpoint.username||endpoint.password)throw new TypeError('Invalid RPC URL');
 if(typeof chainId!=='bigint'||chainId<=0n||typeof from!=='bigint'||typeof to!=='bigint'||from<0n||to<from||to-from>=1000n)throw new RangeError('Invalid chain ID or block range');
 if(address!==undefined&&!addressPattern.test(address))throw new TypeError('Invalid address');
 const actual=await rpc(endpoint.href,'eth_chainId',[],fetchImpl);if(typeof actual!=='string'||!quantity.test(actual)||BigInt(actual)!==chainId)throw new Error('Chain ID mismatch');
 const result=await rpc(endpoint.href,'eth_getLogs',[{fromBlock:q(from),toBlock:q(to),...(address?{address}: {})}],fetchImpl);
 if(!Array.isArray(result)||result.length>10000)throw new Error('Invalid log result');
 for(const log of result){if(!log||!quantity.test(log.blockNumber)||!quantity.test(log.logIndex)||!hex32.test(log.blockHash)||!hex32.test(log.transactionHash)||!addressPattern.test(log.address)||typeof log.data!=='string'||!/^0x(?:[0-9a-f]{2})*$/i.test(log.data)||!Array.isArray(log.topics)||log.topics.length>4||!log.topics.every(t=>hex32.test(t))||log.removed!==false)throw new Error('Malformed or removed log');const block=BigInt(log.blockNumber);if(block<from||block>to||(address&&log.address.toLowerCase()!==address.toLowerCase()))throw new Error('Log outside requested filter')}
 return {chainId:chainId.toString(),from:from.toString(),to:to.toString(),authenticated:false,logs:result};
}
