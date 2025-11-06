// Yjs 연결 및 동기화 관리

import * as Y from "yjs";
import { WebsocketProvider } from "y-websocket";
import { Awareness } from "y-protocols/awareness.js";
import type { DOMElements } from "../ui/dom";
import { renderHighlights } from "../awareness/highlights";

export interface YjsConnection {
  doc: Y.Doc;
  ytext: Y.Text;
  provider: WebsocketProvider;
  awareness: Awareness;
}

let connection: YjsConnection | null = null;

export function connect(
  roomName: string,
  userName: string,
  dom: DOMElements
): YjsConnection | null {
  // 기존 연결 종료
  if (connection?.provider) {
    connection.provider.destroy();
    connection = null;
  }

  // 1️⃣ 문서 생성
  const doc = new Y.Doc();
  const ytext = doc.getText("shared");

  // 2️⃣ WebSocket 서버 연결
  const provider = new WebsocketProvider("ws://localhost:1234", roomName, doc);

  // 3️⃣ Awareness 생성 (현재 사용자 상태)
  const awareness = new Awareness(doc);
  provider.awareness = awareness;

  // 초기 내 상태 설정
  const setLocalUser = () => {
    awareness.setLocalStateField("user", {
      name: dom.nameInput.value || "Anonymous",
      color: `hsl(${Math.floor(Math.random() * 360)}, 70%, 60%)`,
    });
  };
  setLocalUser();

  // 사용자 이름이 바뀌면 로컬 상태 갱신
  dom.nameInput.addEventListener("change", setLocalUser);

  // Awareness 변경 시 사용자 목록 & 하이라이트 갱신
  awareness.on("change", () => {
    const states = Array.from(
      awareness.getStates().values() as IterableIterator<any>
    );
    dom.usersEl.innerHTML = states
      .map(
        (s: any) =>
          `<span style="color:${s.user?.color ?? "#888"}">${
            s.user?.name ?? "Unknown"
          }</span>`
      )
      .join(", ");
    renderHighlights(dom.highlights, ytext, awareness);
  });

  // 4️⃣ Yjs → textarea
  ytext.observe(() => {
    const newVal = ytext.toString();
    if (dom.editor.value !== newVal) dom.editor.value = newVal;
    renderHighlights(dom.highlights, ytext, awareness);
  });

  // 5️⃣ textarea → Yjs
  dom.editor.addEventListener("input", () => {
    const current = ytext.toString();
    const next = dom.editor.value;
    if (current !== next) {
      doc.transact(() => {
        ytext.delete(0, current.length);
        ytext.insert(0, next);
      });
    }
  });

  // 커서/선택 범위를 Awareness로 전파
  const publishCursor = () => {
    if (!awareness) return;
    const anchor = dom.editor.selectionStart ?? 0;
    const head = dom.editor.selectionEnd ?? anchor;
    awareness.setLocalStateField("cursor", { anchor, head });
    renderHighlights(dom.highlights, ytext, awareness);
  };
  dom.editor.addEventListener("keyup", publishCursor);
  dom.editor.addEventListener("mouseup", publishCursor);
  dom.editor.addEventListener("keydown", () => {
    // 키 입력 직후 selection 변동 반영 위해 다음 tick에 갱신
    setTimeout(publishCursor, 0);
  });
  // Connect 직후 한 번 게시
  publishCursor();

  // textarea 스크롤을 백드롭에 동기화
  const syncScroll = () => {
    // 하이라이트 레이어를 반대로 이동시켜 시각적으로 스크롤과 일치시킵니다.
    const x = dom.editor.scrollLeft || 0;
    const y = dom.editor.scrollTop || 0;
    dom.highlights.style.transform = `translate(${-x}px, ${-y}px)`;
  };
  dom.editor.addEventListener("scroll", syncScroll);
  // 연결 직후 한 번 맞추기
  syncScroll();

  // 상태 표시
  provider.on("status", (event: any) => {
    dom.statusEl.textContent = event.status;
    dom.statusEl.style.color = event.status === "connected" ? "green" : "gray";
  });

  connection = { doc, ytext, provider, awareness };
  return connection;
}

export function disconnect(): void {
  if (connection?.provider) {
    connection.provider.destroy();
    connection = null;
  }
}

export function getConnection(): YjsConnection | null {
  return connection;
}
