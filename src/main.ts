import "./style.css";
import * as Y from "yjs";
import { WebsocketProvider } from "y-websocket";

// DOM 초기화
document.querySelector<HTMLDivElement>("#app")!.innerHTML = `
  <div style="max-width: 600px; margin: 40px auto; font-family: system-ui;">
    <h1>🪄 Yjs Collaborative Editor</h1>
    <p>같은 방 이름으로 접속하면 실시간 동기화돼요.</p>
    <div style="margin-bottom: 8px;">
      Room: <input id="room" value="demo-room" style="padding:4px;"/>
      <button id="connect">Connect</button>
      <span id="status" style="margin-left:8px; color:gray;">disconnected</span>
    </div>
    <textarea id="editor" rows="10" style="width:100%; font-size:16px;"></textarea>
  </div>
`;

const roomInput = document.getElementById("room") as HTMLInputElement;
const connectBtn = document.getElementById("connect")!;
const statusEl = document.getElementById("status")!;
const editor = document.getElementById("editor") as HTMLTextAreaElement;

let doc: Y.Doc;
let ytext: Y.Text;
let provider: WebsocketProvider | null = null;

function connect() {
  const roomName = roomInput.value.trim() || "demo-room";

  // 기존 연결 종료
  if (provider) {
    provider.destroy();
    provider = null;
    return;
  }

  // 1️⃣ 문서 생성
  doc = new Y.Doc();
  ytext = doc.getText("shared");

  // 2️⃣ WebSocket 서버 연결 (기본 localhost:1234)
  provider = new WebsocketProvider("ws://localhost:1234", roomName, doc);

  // 상태 표시
  provider.on("status", (event: any) => {
    statusEl.textContent = event.status;
    statusEl.style.color = event.status === "connected" ? "green" : "gray";
  });

  // 3️⃣ Yjs → textarea
  ytext.observe(() => {
    const newVal = ytext.toString();
    if (editor.value !== newVal) editor.value = newVal;
  });

  // 4️⃣ textarea → Yjs
  editor.addEventListener("input", () => {
    const current = ytext.toString();
    const next = editor.value;
    if (current !== next) {
      doc.transact(() => {
        ytext.delete(0, current.length);
        ytext.insert(0, next);
      });
    }
  });
}

connectBtn.addEventListener("click", connect);
