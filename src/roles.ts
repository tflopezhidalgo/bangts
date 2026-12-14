export interface Role {
  MAX_BULLETS: number;

  won(deadRoles: string[]): boolean;

  name(): string;
}

export class Sheriff implements Role {
  MAX_BULLETS = 5;

  won(deadRoles: string[]) {
    const renegadeDead = deadRoles.includes('Renegade');
    const outlawsDead = deadRoles.includes('Outlaw');

    return renegadeDead && outlawsDead;
  }

  name() {
    return 'Sheriff';
  }
}

export class Deputy implements Role {
  MAX_BULLETS = 4;

  won(deadRoles: string[]) {
    return false;
  }

  name() {
    return 'Deputy';
  }
}

export class Outlaw implements Role {
  MAX_BULLETS = 4;

  won(deadRoles: string[]) {
    return deadRoles.includes('Sheriff');
  }

  name() {
    return 'Outlaw';
  }
}

export class Renegade implements Role {
  MAX_BULLETS = 4;

  won(deadRoles: string[]) {
    const sheriffDead = deadRoles.includes('Sheriff');
    const outlawsDead = deadRoles.includes('Outlaw');

    return sheriffDead && outlawsDead;
  }

  name(): string {
    return 'Renegade';
  }
}
