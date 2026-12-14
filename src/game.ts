import { Sheriff } from './roles';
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
  private deadRoles: string[];

  private gameFinished: boolean;

  constructor() {
    this.players = [];
    this.deadRoles = [];

    this.gameFinished = false;
  }

  async start(): Promise<void> {
    console.log('Starting game.');

    while (!this.isOver()) {
      for (const player of this.players) {
        if (!player.isDead()) {
          player.play(this.players.filter((p) => p !== player));
          await sleep(2000);
        }
      }
    }

    console.log('Game finished.');
  }

  onPlayerDead(roleName: string) {
    this.deadRoles.push(roleName);

    for (const player of this.players) {
      if (player.objectiveAccomplished(this.deadRoles)) {
        console.log(player.name, 'won!');
        this.gameFinished = true;
        break;
      }
    }
  }

  addPlayer(p: Player) {
    p.onDead((n) => this.onPlayerDead(n));

    this.players.push(p);
  }

  isOver(): boolean {
    return this.gameFinished;
  }
}
