import { Role } from './roles';
import { Card } from './cards';
import { Deck } from './game';

/**
 * A seat at the table that plays turns, takes damage and can die.
 * Implementations own their hand, bullets and role.
 */
export interface Player {
  name: string;

  play(players: Player[]): void;

  isDead(): boolean;

  onDamage(): void;

  onDead(cb: (r: string) => void): void;

  objectiveAccomplished(deadRoles: string[]): boolean;
}

/**
 * Automatic player in a Bang game. Draws from the deck, plays a card from hand, and
 * reports death to the game through the onDead callback.
 * Depends on a Deck for draws and discards, and on a Role for bullets and win condition.
 */
export class AutomaticPlayer implements Player {
  public name: string;
  private deck: Deck;
  private discardDeck: Deck;

  private hand: Card[];
  private role: Role;

  private bullets: number;

  private onDeadCallback: (r: string) => void;

  constructor({
    name,
    deck,
    discardDeck,
    role,
  }: {
    name: string;
    deck: Deck;
    discardDeck: Deck;
    role: Role;
  }) {
    this.name = name;
    this.role = role;
    this.deck = deck;
    this.discardDeck = discardDeck;
    this.hand = [];

    this.onDeadCallback = () => {};

    this.bullets = this.role.MAX_BULLETS;
  }

  play(players: Player[]): void {
    console.log(this.name, 'playing.');

    const cards = this.deck.draw(2);

    console.log(this.name, 'grabbed 2 cards', cards);

    this.hand = this.hand.concat(cards);
    const card = this.hand.pop();

    console.log('Card', card);

    if (card) {
      console.log(this.name, 'playing card', card);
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
      console.log(this.name, 'current life', this.bullets);
    } else {
      const role = this.getRole();
      console.log(this.name, ' dead!');
      this.onDeadCallback(role.name());
    }
  }

  onDead(cb: (r: string) => void): void {
    this.onDeadCallback = cb;
  }

  objectiveAccomplished(deadRoles: string[]): boolean {
    return this.role.won(deadRoles);
  }

  private getRole(): Role {
    return this.role;
  }

  private life(): number {
    return this.bullets;
  }
}

/**
 * Human-controlled player in a Bang game. Takes its turns from a person instead of
 * the game loop. Not implemented yet.
 */
export class HumanPlayer implements Player {
  public name: string;

  constructor({ name }: { name: string }) {
    this.name = name;
  }

  play(players: Player[]): void {
    throw new Error('HumanPlayer.play not implemented');
  }

  isDead(): boolean {
    throw new Error('HumanPlayer.isDead not implemented');
  }

  onDamage(): void {
    throw new Error('HumanPlayer.onDamage not implemented');
  }

  onDead(cb: (r: string) => void): void {
    throw new Error('HumanPlayer.onDead not implemented');
  }

  objectiveAccomplished(deadRoles: string[]): boolean {
    throw new Error('HumanPlayer.objectiveAccomplished not implemented');
  }
}
