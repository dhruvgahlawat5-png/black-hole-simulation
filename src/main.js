const canvas = document.getElementById("spaceCanvas");
const ctx = canvas.getContext("2d");

ctx.fillStyle = "#080d16";
ctx.fillRect(0, 0, canvas.width, canvas.height);

ctx.beginPath();
ctx.arc(canvas.width / 2, canvas.height / 2, 55, 0, Math.PI * 2);
ctx.fillStyle = "#000000";
ctx.fill();
ctx.strokeStyle = "#f4b56b";
ctx.lineWidth = 3;
ctx.stroke();
