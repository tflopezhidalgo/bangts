import { Bang, Card, Missed } from './cards';
import { BangGame, Deck } from './game';
import { AutomaticPlayer } from './player';
import { Outlaw, Renegade, Sheriff } from './roles';

function randomCard(): Card {
  return Math.random() < 0.5 ? new Bang() : new Missed();
}

async function main() {
  const cards = Array.from({ length: 100 }).map(() => randomCard());
  const deck = new Deck({ cards });

  const discardDeck = new Deck({ cards: [] });

  const sheriff = new Sheriff();
  const renegade = new Renegade();
  const outlaw1 = new Outlaw();
  const outlaw2 = new Outlaw();

  const player1 = new AutomaticPlayer({ name: 'Sheriff', deck, discardDeck, role: sheriff });
  const player2 = new AutomaticPlayer({ name: 'Renegade', deck, discardDeck, role: renegade });
  const player3 = new AutomaticPlayer({ name: 'Outlaw 1', deck, discardDeck, role: outlaw1 });
  const player4 = new AutomaticPlayer({ name: 'Outlaw 2', deck, discardDeck, role: outlaw2 });

  const game = new BangGame();

  game.addPlayer(player1);
  game.addPlayer(player2);
  game.addPlayer(player3);
  game.addPlayer(player4);

  await game.start();
}

main();
