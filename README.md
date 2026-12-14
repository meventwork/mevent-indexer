# Mevent Indexer
A read-only EVM RPC adapter with explicit chain-ID validation, bounded block ranges and log shape checks. Requires an operator-provided RPC endpoint and chain ID from official documentation. No hardcoded Robinhood endpoint, background indexing, finality or receipt authentication. RPC output is unverified. Node 22+, npm test.
```js
import {fetchLogs} from './src/indexer.mjs';
const result = await fetchLogs({url:process.env.RPC_URL,chainId:BigInt(process.env.CHAIN_ID),from:100n,to:110n});
```
