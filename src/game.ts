import { Role, Sheriff } from './roles';
import { Card } from './cards';
import { Player } from './player';
import { sleep } from './utils/sleep';

export class Deck {
  private cards: Card[];

  constructor({ cards }: { cards: Card[] }) {
    this.cards = cards;
  }

  draw(n: number): Card[] {
    return this.cards.splice(0, n);
  }

  add(card: Card): void {
    this.cards.push(card);
  }
}

export interface Game {
  start(): Promise<void>;

  addPlayer(p: Player): void;

  isOver(): boolean;
}

export class BangGame implements Game {
  private players: Player[];

  private sheriff?: Sheriff;

  private gameFinished: boolean;

  constructor() {
    this.players = [];

    this.gameFinished = false;
  }

  async start(): Promise<void> {
    console.log('Starting game.');

    while (!this.isOver()) {
      for (const player of this.players) {
        if (!player.isDead()) {
          console.log('-------------')
          player.play(this.players.filter((p) => p !== player));
          await sleep(1000);
        }
      }
    }

    console.log('Game finished.');
  }

  onPlayerDead(role: Role) {
    this.players.forEach((p) => p.onRoleDied(role));
  }

  onPlayerWon(winner: Player) {
    if (this.gameFinished) return;

    console.log(winner.name, 'won!');
    this.gameFinished = true;
  }

  addPlayer(p: Player) {
    p.onDead((r) => this.onPlayerDead(r));
    p.onWin(() => this.onPlayerWon(p));

    p.introduceTo(this.players);
    this.players.forEach((other) => other.introduceTo([p]));

    this.players.push(p);
  }

  isOver(): boolean {
    return this.gameFinished;
  }
}
