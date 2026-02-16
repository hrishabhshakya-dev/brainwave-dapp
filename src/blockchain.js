const SHA256 = require('crypto-js/sha256');
const EC = require('elliptic').ec;
const ec = new EC('secp256k1');

class Transaction {
    constructor(fromaddress, toaddress, amount) {
        this.fromaddress = fromaddress;
        this.toaddress = toaddress;
        this.amount = amount;
    }

    calculatehash(){
        return SHA256(this.fromaddress + this.toaddress + this.amount).toString();
    }

    signTransaction(signingKey){
        if(signingKey.getPublic('hex') !== this.fromaddress){
            throw new Error("you cannot sign transactions for other wallets");
            
        }

        const hashTx = this.calculatehash();
        const sig = signingKey.sign(hashTx,'base64');
        this.signature = sig.toDER('hex');
    }

    isValid(){
        if(this.fromaddress === null) return true;

        if(!this.signature || this.signature.length === 0){
            throw new Error("no signature in this transaction");
            
        }

        const publickey = ec.keyFromPublic(this.fromaddress,'hex');
        return publickey.verify(this.calculatehash(), this.signature);
    }
}

class Block {
    constructor(timestamp, transaction, previoushash = '') {
        this.timestamp = timestamp;
        this.transaction = transaction;
        this.previoushash = previoushash;
        this.nonce = 0;
        this.hash = this.calculatehash();
    }

    calculatehash() {
        return SHA256(
            this.previoushash + this.timestamp + JSON.stringify(this.transaction) + this.nonce
        ).toString();
    }

    mineblock(difficulty) {
        while (this.hash.substring(0, difficulty) !== Array(difficulty + 1).join("0")) {
            this.nonce++;
            this.hash = this.calculatehash();
        }
        console.log("Block mined: " + this.hash);
    }

    hasValidTransaction(){
        for(const tx of this.transaction){
            if(!tx.isValid()){
                return false;
            }
        }

        return true;
    }
}

class Blockchain {
    constructor() {
        this.chain = [this.creategenesisblock()];
        this.difficulty = 2 ;
        this.pendingtransaction = [];
        this.miningreward = 100;
    }

    creategenesisblock() {
        return new Block("01/01/2020", [], "0");
    }

    getlatestblock() {
        return this.chain[this.chain.length - 1];
    }

    minependingtransaction(miningrewardaddress) {
        let block = new Block(Date.now(), this.pendingtransaction, this.getlatestblock().hash);
        block.mineblock(this.difficulty);

        console.log('Block successfully mined!');
        this.chain.push(block);

        this.pendingtransaction = [
            new Transaction(null, miningrewardaddress, this.miningreward)
        ];
    }

    addtransaction(transaction) {

        if (!transaction.fromaddress || !transaction.toaddress){
            throw new Error("a transaction must have from and to address");
            
        }

        if (!transaction.isValid()){
            throw new Error("cannot add invalid transaction");
            
        }

        this.pendingtransaction.push(transaction);
    }

    getbalanceofaddress(address) {
        let balance = 0;

        for (const block of this.chain) {
            for (const trans of block.transaction) {
                if (trans.fromaddress === address) {
                    balance -= trans.amount;
                }
                if (trans.toaddress === address) {
                    balance += trans.amount;
                }
            }
        }
        return balance;
    }

    ischainvalid() {
        for (let i = 1; i < this.chain.length; i++) {
            const currentblock = this.chain[i];
            const previousblock = this.chain[i - 1];

            if (!currentblock.hasValidTransaction()){
                return false;
            }

            if (currentblock.hash !== currentblock.calculatehash()) {
                return false;
            }
            if (currentblock.previoushash !== previousblock.hash) {
                return false;
            }
        }
        return true;
    }
}

module.exports.Blockchain = Blockchain;
module.exports.Transaction = Transaction;