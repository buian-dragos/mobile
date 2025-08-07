const socket = new WebSocket("ws://192.168.1.183:2528");

socket.onopen = () => {
  console.log("✅ WebSocket connected");
};

socket.onmessage = (event) => {
  console.log("📨 WebSocket message received:", event.data);
};

socket.onclose = () => {
  console.log("❌ WebSocket disconnected");
};

socket.onerror = (error) => {
  console.error("WebSocket error:", error);
};

export default socket;
