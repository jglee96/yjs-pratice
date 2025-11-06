import "./style.css";
import * as Y from "yjs";
import { WebsocketProvider } from "y-websocket";
import { Awareness } from "y-protocols/awareness.js";

// DOM 초기화
document.querySelector<HTMLDivElement>("#app")!.innerHTML = `
  <div style="max-width: 600px; margin: 40px auto; font-family: system-ui;">
    <h1>🪄 Yjs Collaborative Editor</h1>
    <p>같은 방 이름으로 접속하면 실시간 동기화돼요.</p>
    <div style="margin-bottom: 8px;">
      Room: <input id="room" value="demo-room" style="padding:4px; width:120px;"/>
      Name: <input id="name" value="User-${Math.floor(
        Math.random() * 100
      )}" style="padding:4px; width:100px;"/>
      <button id="connect">Connect</button>
      <span id="status" style="margin-left:8px; color:gray;">disconnected</span>
    </div>
    <textarea id="editor" rows="10" style="width:100%; font-size:16px;"></textarea>
    <div id="users" style="margin-top:8px; font-size:14px; color:#555;"></div>
  </div>
`;

const roomInput = document.getElementById("room") as HTMLInputElement;
const nameInput = document.getElementById("name") as HTMLInputElement;
const connectBtn = document.getElementById("connect")!;
const statusEl = document.getElementById("status")!;
const editor = document.getElementById("editor") as HTMLTextAreaElement;
const usersEl = document.getElementById("users")!;

let doc: Y.Doc;
let ytext: Y.Text;
let provider: WebsocketProvider | null = null;
let awareness: Awareness | null = null;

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

  // 2️⃣ WebSocket 서버 연결
  provider = new WebsocketProvider("ws://localhost:1234", roomName, doc);

  // 3️⃣ Awareness 생성 (현재 사용자 상태)
  awareness = new Awareness(doc);
  provider.awareness = awareness;

  // 내 정보 등록
  awareness.setLocalStateField("user", {
    name: nameInput.value || "Anonymous",
    color: `hsl(${Math.floor(Math.random() * 360)}, 70%, 60%)`,
  });

  // 다른 사용자 상태 감지
  awareness.on("change", () => {
    const states = Array.from(awareness!.getStates().values());
    usersEl.innerHTML = states
      .map(
        (s: any) => `<span style="color:${s.user.color}">${s.user.name}</span>`
      )
      .join(", ");
  });

  // 4️⃣ Yjs → textarea
  ytext.observe(() => {
    const newVal = ytext.toString();
    if (editor.value !== newVal) editor.value = newVal;
  });

  // 5️⃣ textarea → Yjs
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

  // 상태 표시
  provider.on("status", (event: any) => {
    statusEl.textContent = event.status;
    statusEl.style.color = event.status === "connected" ? "green" : "gray";
  });
}

connectBtn.addEventListener("click", connect);
