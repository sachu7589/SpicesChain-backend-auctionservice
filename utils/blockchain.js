const crypto = require('crypto');

class Blockchain {
  constructor() {
    this.chain = [];
    this.pendingTransactions = [];
    this.difficulty = 2;
    this.miningReward = 100;
  }

  createGenesisBlock() {
    return {
      index: 0,
      timestamp: Date.now(),
      transactions: [],
      previousHash: '0',
      nonce: 0,
      hash: this.calculateHash(0, Date.now(), [], '0', 0)
    };
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  createTransaction(auctionData) {
    const transaction = {
      from: 'admin',
      to: 'auction_contract',
      amount: 0,
      data: auctionData,
      timestamp: Date.now(),
      transactionId: this.generateTransactionId(auctionData)
    };
    
    this.pendingTransactions.push(transaction);
    return transaction;
  }
 
  minePendingTransactions(miningRewardAddress) {
    const block = {
      index: this.chain.length,
      timestamp: Date.now(),
      transactions: this.pendingTransactions,
      previousHash: this.chain.length > 0 ? this.getLatestBlock().hash : '0',
      nonce: 0
    };

    block.hash = this.mineBlock(block);
    this.chain.push(block);
    this.pendingTransactions = [];
    
    return block;
  }

  mineBlock(block) {
    let hash = this.calculateHash(block.index, block.timestamp, block.transactions, block.previousHash, block.nonce);
    
    while (hash.substring(0, this.difficulty) !== Array(this.difficulty + 1).join('0')) {
      block.nonce++;
      hash = this.calculateHash(block.index, block.timestamp, block.transactions, block.previousHash, block.nonce);
    }
    
    return hash;
  }

  calculateHash(index, timestamp, transactions, previousHash, nonce) {
    return crypto.createHash('sha256')
      .update(index + timestamp + JSON.stringify(transactions) + previousHash + nonce)
      .digest('hex');
  }

  generateTransactionId(auctionData) {
    return crypto.createHash('sha256')
      .update(JSON.stringify(auctionData) + Date.now())
      .digest('hex');
  }

  addAuctionToBlockchain(auctionData) {
    // Create transaction for auction
    const transaction = this.createTransaction(auctionData);
    
    // Mine the block
    const block = this.minePendingTransactions('admin');
    
    return {
      transactionId: transaction.transactionId,
      blockHash: block.hash,
      blockIndex: block.index,
      timestamp: block.timestamp
    };
  }

  verifyBlockchain() {
    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

      if (currentBlock.hash !== this.calculateHash(
        currentBlock.index,
        currentBlock.timestamp,
        currentBlock.transactions,
        currentBlock.previousHash,
        currentBlock.nonce
      )) {
        return false;
      }

      if (currentBlock.previousHash !== previousBlock.hash) {
        return false;
      }
    }
    return true;
  }

  getAuctionHistory() {
    const auctions = [];
    this.chain.forEach(block => {
      block.transactions.forEach(transaction => {
        if (transaction.to === 'auction_contract') {
          auctions.push({
            transactionId: transaction.transactionId,
            blockHash: block.hash,
            blockIndex: block.index,
            timestamp: transaction.timestamp,
            auctionData: transaction.data
          });
        }
      });
    });
    return auctions;
  }
}

// Create singleton instance
const blockchain = new Blockchain();

// Create genesis block if chain is empty
if (blockchain.chain.length === 0) {
  blockchain.chain.push(blockchain.createGenesisBlock());
}

module.exports = blockchain;
