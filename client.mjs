const response = await fetch("http://localhost:3000/produto", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ username: "Andre", password: 123 }),
});

const body = await response.text();
console.log(body);
