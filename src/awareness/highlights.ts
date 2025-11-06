// Awareness 기반 하이라이트 렌더링

import { Awareness } from "y-protocols/awareness.js";
import * as Y from "yjs";
import { escapeHtml } from "../utils/escapeHtml";
import type { PresenceState } from "../types";

export function getPresenceMap(
  awareness: Awareness | null
): Map<number, PresenceState> {
  if (!awareness) return new Map();
  return awareness.getStates() as Map<number, PresenceState>;
}

export function renderHighlights(
  highlights: HTMLElement | null,
  ytext: Y.Text | null,
  awareness: Awareness | null
): void {
  if (!highlights) return;
  const text = ytext?.toString() ?? "";

  // 수집: 다른 사용자 selection/caret
  const ranges: {
    start: number;
    end: number;
    color: string;
    name: string;
    caret: boolean;
  }[] = [];
  for (const [, st] of getPresenceMap(awareness)) {
    const name = st.user?.name ?? "Unknown";
    const color = st.user?.color ?? "rgba(0,0,255,.35)";
    const cur = st.cursor;
    if (!cur) continue;
    const a = Math.max(0, Math.min(cur.anchor, cur.head));
    const b = Math.max(0, Math.max(cur.anchor, cur.head));
    if (a === b) {
      ranges.push({ start: a, end: b, color, name, caret: true });
    } else {
      ranges.push({ start: a, end: b, color, name, caret: false });
    }
  }

  // 마커 기반로 문자열 조립
  type Mark = {
    pos: number;
    open?: { color: string; name: string; caret: boolean };
    close?: boolean;
  };
  const marks: Mark[] = [];
  for (const r of ranges) {
    marks.push({
      pos: r.start,
      open: { color: r.color, name: r.name, caret: r.caret },
    });
    marks.push({ pos: r.end, close: true });
  }
  marks.sort((a, b) => a.pos - b.pos || (a.close ? 1 : -1)); // open 먼저

  let out = "";
  let idx = 0;
  const openStack: { color: string; name: string; caret: boolean }[] = [];

  function pushOpen(m: NonNullable<Mark["open"]>) {
    if (m.caret) {
      // zero-width caret
      out += `<span class="caret" style="border-left:2px solid ${m.color}; margin-left:-1px; display:inline-block; height:1em; vertical-align:text-bottom;"></span>`;
    } else {
      out += `<mark style="background:${m.color}33; border-left:2px solid ${m.color}; border-right:2px solid ${m.color}; border-radius:2px; padding:0 0.5px;">`;
      openStack.push(m);
    }
  }
  function closeOne() {
    const last = openStack.pop();
    if (last) out += `</mark>`;
  }

  for (const m of marks) {
    if (idx < m.pos) {
      out += escapeHtml(text.slice(idx, m.pos));
      idx = m.pos;
    }
    if (m.open) pushOpen(m.open);
    if (m.close) closeOne();
  }
  if (idx < text.length) out += escapeHtml(text.slice(idx));

  // 닫히지 않은 mark 정리
  while (openStack.length) {
    closeOne();
  }

  highlights.innerHTML = out;
}
