import { Player } from './player';

export interface Card {
  canBePlayedInTurn(): boolean;

  play(target?: Player): void;
}

export class Bang implements Card {
  canBePlayedInTurn() {
    return true;
  } 

  play(target: Player): void {
    target.onDamage();
  }
}

export class Missed implements Card {
  canBePlayedInTurn() {
    return false;
  } 

  play(): void {
    console.log('Oops, missed that one.')
  }
}
