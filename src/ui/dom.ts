// DOM 초기화 및 요소 참조 관리

export interface DOMElements {
  roomInput: HTMLInputElement;
  nameInput: HTMLInputElement;
  connectBtn: HTMLButtonElement;
  statusEl: HTMLSpanElement;
  editor: HTMLTextAreaElement;
  usersEl: HTMLDivElement;
  backdrop: HTMLDivElement;
  highlights: HTMLDivElement;
}

export function initializeDOM(): DOMElements {
  // DOM 초기화
  document.querySelector<HTMLDivElement>("#app")!.innerHTML = `
    <div style="max-width: 720px; margin: 40px auto; font-family: system-ui;">
      <h1>🪄 Yjs Collaborative Editor</h1>
      <p>같은 방 이름으로 접속하면 실시간 동기화돼요. (Awareness: 사용자/커서/선택 영역 표시)</p>
      <div style="margin-bottom: 8px; display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
        <div>Room: <input id="room" value="demo-room" style="padding:4px; width:140px;"/></div>
        <div>Name: <input id="name" value="User-${Math.floor(
          Math.random() * 100
        )}" style="padding:4px; width:120px;"/></div>
        <button id="connect">Connect / Disconnect</button>
        <span id="status" style="margin-left:8px; color:gray;">disconnected</span>
      </div>

      <div style="position:relative; border:1px solid #ddd; border-radius:8px;">
        <!-- backdrop/highlights (텍스트 미러 + 선택 표시) -->
        <div id="backdrop" style="pointer-events:none; position:absolute; inset:0; padding:12px; white-space:pre-wrap; word-wrap:break-word; font:16px/24px system-ui; color:transparent; overflow:hidden;">
          <div id="highlights"></div>
        </div>
        <!-- 실제 편집 textarea -->
        <textarea id="editor" rows="12" wrap="soft" spellcheck="false" autocapitalize="off" autocomplete="off" style="position:relative; background:transparent; width:100%; box-sizing:border-box; padding:12px; font:16px/24px system-ui; border:0; resize:vertical; outline:none; letter-spacing:normal; tab-size:4;"></textarea>
      </div>

      <div id="users" style="margin-top:10px; font-size:14px; color:#555;"></div>
    </div>
  `;

  // DOM 요소 참조
  return {
    roomInput: document.getElementById("room") as HTMLInputElement,
    nameInput: document.getElementById("name") as HTMLInputElement,
    connectBtn: document.getElementById("connect") as HTMLButtonElement,
    statusEl: document.getElementById("status") as HTMLSpanElement,
    editor: document.getElementById("editor") as HTMLTextAreaElement,
    usersEl: document.getElementById("users") as HTMLDivElement,
    backdrop: document.getElementById("backdrop") as HTMLDivElement,
    highlights: document.getElementById("highlights") as HTMLDivElement,
  };
}

export function initializeStyles(): void {
  // 간단한 caret 깜빡임 스타일
  const style = document.createElement("style");
  style.textContent = `
    #backdrop mark { background-clip: padding-box; }
    #backdrop .caret { animation: caret-blink 1.2s step-end infinite; }
    @keyframes caret-blink { 50% { border-color: transparent; } }
    #backdrop, #backdrop #highlights {
      white-space: pre-wrap;
      word-break: break-word;
      font: 16px/24px system-ui;
      letter-spacing: normal;
      tab-size: 4;
    }
  `;
  document.head.appendChild(style);
}

