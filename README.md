# Celo Crossword Connection Tracking

Here is the information you requested to track users' interactions with the Crossword contract.

## Contract Details

- **Network**: Celo Mainnet
- **Address**: `0x9057D09e0C9cBb863C002FC0E1Af1098df5B7648`
- **Explorer**: [CeloScan](https://celoscan.io/address/0x9057D09e0C9cBb863C002FC0E1Af1098df5B7648)

> [!NOTE]
> Ensure you are querying the Celo Mainnet for production data.

# How to Track User Interactions (Client Guide)

Here is exactly how to track player interactions (crossword completions) from the blockchain.

### 1. Is it always the same contract?

**YES.**
The main contract address is constant. You do not need to update it when new crosswords are created.
**Contract Address:** `0x9057D09e0C9cBb863C002FC0E1Af1098df5B7648` (Celo Mainnet)

### 2. How to Track?

You need two things:

1.  **Crossword ID**: The unique ID of the game you want to check.
2.  **User Address**: The player's wallet.

You simply call the view function `userCompletedCrossword(id, user)` on the contract. It returns `true` or `false`.

### 3. How to get the ID?

You have two options:

- **A. Use our API (Fastest)**:
  - `GET https://celo-crossword-web.vercel.app/api/crosswords/current` (Returns the active ID)
  - `GET https://celo-crossword-web.vercel.app/api/crosswords` (Returns all IDs)
- **B. Read from Contract**: Call `getCurrentCrossword()` on the contract.

### 4. Running the Demo Script

We have included a script in `apps/web/check-tracking.ts` that demonstrates this flow:

```bash
# In apps/web directory
npx tsx check-tracking.ts
```

This script:

1.  Connects to Celo Mainnet.
2.  Fetches the **Current Crossword ID** instantly.
3.  Checks if your specified user has completed it.

## ABI Snippet

Here is the minimal ABI required to check for user completion and listen for completion events.

```json
[
  {
    "type": "function",
    "name": "userCompletedCrossword",
    "inputs": [
      { "name": "crosswordId", "type": "bytes32" },
      { "name": "user", "type": "address" }
    ],
    "outputs": [{ "name": "", "type": "bool" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getCurrentCrossword",
    "inputs": [],
    "outputs": [
      { "name": "crosswordId", "type": "bytes32" },
      { "name": "crosswordData", "type": "string" },
      { "name": "updatedAt", "type": "uint256" }
    ],
    "stateMutability": "view"
  },
  {
    "type": "event",
    "name": "CrosswordCompleted",
    "inputs": [
      { "name": "crosswordId", "type": "bytes32", "indexed": true },
      { "name": "user", "type": "address", "indexed": true },
      { "name": "timestamp", "type": "uint256", "indexed": false },
      { "name": "durationMs", "type": "uint256", "indexed": false }
    ],
    "anonymous": false
  }
]
```

## React Hook (Frontend)

You can use this hook in a React application (using `wagmi`) to check if the connected user has completed the current crossword.

```typescript
import { useContractRead } from "wagmi";

const CROSSWORD_CONTRACT = "0x9057D09e0C9cBb863C002FC0E1Af1098df5B7648";
const ABI = [
  /* Paste ABI Snippet Here */
];

export const useIsCrosswordCompleted = (crosswordId, userAddress) => {
  return useContractRead({
    address: CROSSWORD_CONTRACT,
    abi: ABI,
    functionName: "userCompletedCrossword",
    args: [crosswordId, userAddress],
    enabled: !!crosswordId && !!userAddress,
    watch: true, // Auto-update if status changes
  });
};
```

## Backend Script (Viem)

If you wanted to check this from a backend service using `viem`:

```typescript
import { createPublicClient, http } from "viem";
import { celo } from "viem/chains";

const client = createPublicClient({
  chain: celo,
  transport: http(),
});

const CROSSWORD_CONTRACT = "0x9057D09e0C9cBb863C002FC0E1Af1098df5B7648";

async function checkCompletion(userAddress, crosswordId) {
  const isCompleted = await client.readContract({
    address: CROSSWORD_CONTRACT,
    abi: ABI, // Use the ABI Snippet above
    functionName: "userCompletedCrossword",
    args: [crosswordId, userAddress],
  });

  return isCompleted;
}
```
