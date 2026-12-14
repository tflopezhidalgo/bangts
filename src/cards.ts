import { Player } from "./game";

export interface Card {
  play(player?: Player): void;
}

export class Bang implements Card {
  play(player: Player): void {
    player.onDamage();
  }
}
