// 타입 정의

export type Cursor = { anchor: number; head: number };

export type PresenceState = {
  user?: { name: string; color: string };
  cursor?: Cursor;
};

