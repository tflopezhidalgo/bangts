import { Sheriff, Role } from "./roles";
import { Card } from "./cards";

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

export class Player {
  public name: string;
  private deck: Deck;
  private discardDeck: Deck;

  private hand: Card[];
  private role: Role;

  private bullets: number;

  private onDeadCallback: (r: string) => void;

  constructor({ name, deck, discardDeck, role }: { name: string; deck: Deck; discardDeck: Deck; role: Role }) {
    this.name = name;
    this.role = role;
    this.deck = deck;
    this.discardDeck = discardDeck;
    this.hand = [];

    this.onDeadCallback = () => {}

    this.bullets = this.role.MAX_BULLETS;
  }

  play(players: Player[]): void {
    console.log(this.name, 'playing.');

    const cards = this.deck.draw(2);

    console.log(this.name, 'grabbed 2 cards', cards)

    this.hand = this.hand.concat(cards);
    const card = this.hand.pop();

    console.log('Card', card)

    if (card) {
      console.log(this.name, 'playing card', card)
      card.play(players[0]);
    }
    // Look at your hand.
    // Play as many blue cards or green ones you want.
    // At the end of the round we need to have as much as lives we have.

    while (this.hand.length > this.life()) {
      const current = this.hand.pop();
      this.discardDeck.add(current!);
    }
  }

  isDead(): boolean {
    return this.bullets === 0;
  }

  onDamage(): void {
    // Play any "covering" card

    console.log(this.name, 'received damage');

    if (!this.isDead()) {
      this.bullets = this.bullets - 1;
      console.log(this.name, 'current life', this.bullets)
    } else {
      const role = this.getRole();
      console.log(this.name, ' dead!')
      this.onDeadCallback(role.name())
    }
  }

  onDead(cb: (r: string) => void): void {
    this.onDeadCallback = cb
  }

  objectiveAccomplished(deadRoles: string[]): boolean {
    return this.role.won(deadRoles)
  }

  private getRole(): Role {
    return this.role;
  }

  private life(): number {
    return this.bullets;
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
    console.log("Starting game.");

    // this.players.forEach(p => p.onDead(n => this.onPlayerDead(n)))

    while (!this.isOver()) {
      for (const player of this.players) {
        if (!player.isDead()) {
          player.play(this.players.filter(p => p !== player));
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      }
    }

    console.log("Game finished.");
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
    p.onDead(n => this.onPlayerDead(n));

    this.players.push(p);
  }

  isOver(): boolean {
    return this.gameFinished;
  }
}
