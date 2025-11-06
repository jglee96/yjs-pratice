// 진입점: 애플리케이션 초기화 및 이벤트 연결

import "./style.css";
import { initializeDOM, initializeStyles } from "./ui/dom";
import { connect, disconnect } from "./yjs/connection";

// UI 초기화
initializeStyles();
const dom = initializeDOM();

// 연결 상태 관리
let isConnected = false;

// 연결/해제 핸들러
function handleConnect() {
  if (isConnected) {
    disconnect();
    dom.statusEl.textContent = "disconnected";
    dom.statusEl.style.color = "gray";
    isConnected = false;
  } else {
    const roomName = dom.roomInput.value.trim() || "demo-room";
    const userName = dom.nameInput.value.trim() || "Anonymous";
    const conn = connect(roomName, userName, dom);
    if (conn) {
      isConnected = true;
    }
  }
}

// 이벤트 리스너 연결
dom.connectBtn.addEventListener("click", handleConnect);
