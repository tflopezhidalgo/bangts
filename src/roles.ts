/**
 * A secret identity with a win condition. Roles are told what happens at the table
 * and tell their owner when the objective is accomplished.
 * Joins and deaths reach a role through double dispatch: the announcing role calls the
 * observer's handler for its own type.
 */
export interface Role {
  MAX_BULLETS: number;

  name(): string;

  announceJoinTo(observer: Role): void;

  announceDeathTo(observer: Role): void;

  onOutlawJoined(): void;

  onRenegadeJoined(): void;

  onSheriffDied(): void;

  onOutlawDied(): void;

  onRenegadeDied(): void;

  onWin(cb: () => void): void;
}

/**
 * Base for all roles. Ignores every table event and never wins, so each role only
 * overrides the events its objective depends on.
 */
abstract class BaseRole implements Role {
  abstract MAX_BULLETS: number;

  private onWinCallback: () => void = () => {};

  abstract name(): string;

  announceJoinTo(observer: Role): void {}

  announceDeathTo(observer: Role): void {}

  onOutlawJoined(): void {}

  onRenegadeJoined(): void {}

  onSheriffDied(): void {}

  onOutlawDied(): void {}

  onRenegadeDied(): void {}

  onWin(cb: () => void): void {
    this.onWinCallback = cb;
  }

  protected win(): void {
    this.onWinCallback();
  }
}

export class Sheriff extends BaseRole {
  MAX_BULLETS = 5;

  private outlawsLeft = 0;
  private renegadesLeft = 0;

  name() {
    return 'Sheriff';
  }

  announceDeathTo(observer: Role): void {
    observer.onSheriffDied();
  }

  onOutlawJoined(): void {
    this.outlawsLeft++;
  }

  onRenegadeJoined(): void {
    this.renegadesLeft++;
  }

  onOutlawDied(): void {
    this.outlawsLeft--;
    this.winIfEnemiesDead();
  }

  onRenegadeDied(): void {
    this.renegadesLeft--;
    this.winIfEnemiesDead();
  }

  private winIfEnemiesDead(): void {
    if (this.outlawsLeft === 0 && this.renegadesLeft === 0) {
      this.win();
    }
  }
}

export class Deputy extends BaseRole {
  MAX_BULLETS = 4;

  name() {
    return 'Deputy';
  }
}

export class Outlaw extends BaseRole {
  MAX_BULLETS = 4;

  name() {
    return 'Outlaw';
  }

  announceJoinTo(observer: Role): void {
    observer.onOutlawJoined();
  }

  announceDeathTo(observer: Role): void {
    observer.onOutlawDied();
  }

  onSheriffDied(): void {
    this.win();
  }
}

export class Renegade extends BaseRole {
  MAX_BULLETS = 4;

  private outlawsLeft = 0;
  private sheriffDead = false;

  name(): string {
    return 'Renegade';
  }

  announceJoinTo(observer: Role): void {
    observer.onRenegadeJoined();
  }

  announceDeathTo(observer: Role): void {
    observer.onRenegadeDied();
  }

  onOutlawJoined(): void {
    this.outlawsLeft++;
  }

  onSheriffDied(): void {
    this.sheriffDead = true;
    this.winIfEnemiesDead();
  }

  onOutlawDied(): void {
    this.outlawsLeft--;
    this.winIfEnemiesDead();
  }

  private winIfEnemiesDead(): void {
    if (this.sheriffDead && this.outlawsLeft === 0) {
      this.win();
    }
  }
}
