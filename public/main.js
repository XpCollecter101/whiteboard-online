const tokenKey = "auth_token";
let socket;

function login() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  const error = document.getElementById("error");

  fetch("/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  })
    .then((res) => {
      if (!res.ok) throw new Error("Invalid login");
      return res.json();
    })
    .then((data) => {
      localStorage.setItem(tokenKey, data.token);
      showTextBoard();
    })
    .catch((err) => {
      error.textContent = err.message;
    });
}

function showTextBoard() {
  document.getElementById("loginScreen").style.display = "none";
  document.getElementById("textBoard").style.display = "block";

  const textarea = document.getElementById("sharedText");
  socket = io();

  // Load current text
  socket.on("init", (text) => {
    textarea.value = text;
  });

  // Update when others change it
  socket.on("update", (text) => {
    textarea.value = text;
  });

  // Send updates on input
  textarea.addEventListener("input", () => {
    socket.emit("update", textarea.value);
  });
}

// Auto-login if token exists
if (localStorage.getItem(tokenKey)) {
  showTextBoard();
}
