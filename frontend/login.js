const users = [
  { username: "admin", password: "1234", role: "Admin" },
  { username: "user", password: "0000", role: "User" }
];

const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  const user = users.find(u => u.username === username && u.password === password);

  if (!user) {
    loginError.textContent = "Username atau password salah!";
    return;
  }

  localStorage.setItem("loggedUser", JSON.stringify(user));
  window.location.href = "index.html";
});
