const{Blockchain, Transaction} = require('./blockchain');
const EC = require('elliptic').ec;
const ec = new EC('secp256k1');

const myKey = ec.keyFromPrivate('02e74919fa9b29c817e629031ee33652808f72bb3c9373d41e7119b6c5c5cbbf');
const myWalletAddress = myKey.getPublic('hex');

// Test blockchain
let savjeecoin = new Blockchain();

const tx1 = new Transaction(myWalletAddress, 'publick key goes here', 10);
tx1.signTransaction(myKey);
savjeecoin.addtransaction(tx1);



console.log('\nStarting the miner again...');
savjeecoin.minependingtransaction(myWalletAddress);

console.log('\nBalance of Xavier is', savjeecoin.getbalanceofaddress(myWalletAddress));



