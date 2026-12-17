import { Role } from './roles';
import { Missed, Card } from './cards';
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

  onDead(cb: (r: Role) => void): void;

  onWin(cb: () => void): void;

  introduceTo(others: Player[]): void;

  onRoleJoined(role: Role): void;

  onRoleDied(role: Role): void;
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

  private onDeadCallback: (r: Role) => void;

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
    console.log(this.name, "'s turn");

    const cards = this.deck.draw(2);

    console.log(this.name, 'grabbed 2 cards', cards);
    this.hand = this.hand.concat(cards);

    // Play phase.
    const card = this.takeFromHand(this.hand.length - 1);
    
    if (card) {
      if (card.canBePlayedInTurn()) {
        console.log(this.name, 'playing card', card);
        card.play(players[0]);
      } else {
        this.hand.push(card);
      }
    }

    // Discard phase.
    const discard = this.hand.splice(0, this.hand.length - this.bullets);

    console.log(this.name, 'discarding cards', discard);
    discard.map(d => this.discardDeck.add(d));
  }

  isDead(): boolean {
    return this.bullets === 0;
  }

  onDamage(): void {
    const missedIdx = this.hand.findIndex(c => c instanceof Missed)
    if (missedIdx !== -1) {
      const missed = this.takeFromHand(missedIdx);
      missed?.play();
      return;
    }

    console.log(this.name, 'received damage');

    if (!this.isDead()) {
      this.bullets = this.bullets - 1;
      console.log(this.name, 'current life', this.bullets);
    } else {
      const role = this.getRole();
      console.log(this.name, ' dead!');
      this.onDeadCallback(role);
    }
  }

  onDead(cb: (r: Role) => void): void {
    this.onDeadCallback = cb;
  }

  onWin(cb: () => void): void {
    this.role.onWin(cb);
  }

  introduceTo(others: Player[]): void {
    others.forEach((o) => o.onRoleJoined(this.role));
  }

  onRoleJoined(role: Role): void {
    role.announceJoinTo(this.role);
  }

  onRoleDied(role: Role): void {
    role.announceDeathTo(this.role);
  }

  private getRole(): Role {
    return this.role;
  }

  private takeFromHand(index: number): Card | undefined {
    return this.hand.splice(index, 1)[0];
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

  onDead(cb: (r: Role) => void): void {
    throw new Error('HumanPlayer.onDead not implemented');
  }

  onWin(cb: () => void): void {
    throw new Error('HumanPlayer.onWin not implemented');
  }

  introduceTo(others: Player[]): void {
    throw new Error('HumanPlayer.introduceTo not implemented');
  }

  onRoleJoined(role: Role): void {
    throw new Error('HumanPlayer.onRoleJoined not implemented');
  }

  onRoleDied(role: Role): void {
    throw new Error('HumanPlayer.onRoleDied not implemented');
  }
}
