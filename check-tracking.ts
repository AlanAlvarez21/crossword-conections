import { createPublicClient, http, defineChain } from 'viem';

// --- Configuration ---

// Celo Mainnet Configuration
const celoMainnet = defineChain({
  id: 42220,
  name: 'Celo',
  nativeCurrency: { name: 'Celo', symbol: 'CELO', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://forno.celo.org'] },
  },
  blockExplorers: {
    default: { name: 'Celo Explorer', url: 'https://celoscan.io' },
  },
});

// Contract Address (Celo Mainnet)
const CONTRACT_ADDRESS = '0x9057D09e0C9cBb863C002FC0E1Af1098df5B7648';

// Minimal ABI to interact with the contract
const ABI = [
  // Check if a user has completed a specific crossword
  {
    type: 'function',
    name: 'userCompletedCrossword',
    inputs: [
      { name: 'crosswordId', type: 'bytes32' },
      { name: 'user', type: 'address' }
    ],
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'view'
  },
  // Get the ID of the currently active crossword
  {
    type: 'function',
    name: 'getCurrentCrossword',
    inputs: [],
    outputs: [
      { name: 'crosswordId', type: 'bytes32' },
      { name: 'crosswordData', type: 'string' },
      { name: 'updatedAt', type: 'uint256' }
    ],
    stateMutability: 'view'
  },
  // Event emitted when a user completes a crossword
  {
    type: 'event',
    name: 'CrosswordCompleted',
    inputs: [
      { name: 'crosswordId', type: 'bytes32', indexed: true },
      { name: 'user', type: 'address', indexed: true },
      { name: 'timestamp', type: 'uint256', indexed: false },
      { name: 'durationMs', "type": "uint256", indexed: false }
    ],
    anonymous: false
  }
] as const;

// --- New Function to List Crosswords ---

// --- Fast Check Function ---

async function main() {
  const client = createPublicClient({
    chain: celoMainnet,
    transport: http(),
  });

  const userToCheck = '0x110B625990ed8b72AEa7E67f25C79cC8A6BC0CB0'; 

  console.log('Celo Crossword Tracking Demo');
  console.log('------------------------------------------------');
  console.log('Contract Address (Always the same):');
  console.log(`    ${CONTRACT_ADDRESS}`);
  
  // 1. Get Current ID (Fast View Function)
  // This answers: "How do we know which game?"
  try {
    console.log('\n  Fetching Current Crossword ID...');
    const [currentId, , updatedAt] = await client.readContract({
        address: CONTRACT_ADDRESS,
        abi: ABI,
        functionName: 'getCurrentCrossword',
    });
    console.log(`ID: ${currentId}`);
    
    // 2. Check Status (Fast View Function)
    // This answers: "Did the user interact/win?"
    console.log(`\n  Checking Status for User: ${userToCheck}...`);
    const hasCompleted = await client.readContract({
        address: CONTRACT_ADDRESS,
        abi: ABI,
        functionName: 'userCompletedCrossword',
        args: [currentId, userToCheck],
    });

    if (hasCompleted) {
        console.log('RESULT: User HAS completed this crossword!');
    } else {
        console.log('RESULT: User has NOT completed it yet.');
    }

  } catch (e) {
      console.error('Error:', e);
  }
}

// Run the script
main();
