// Demonstrações do guia de estilo
const raiz = document.documentElement;
const verGrade = document.querySelector("[data-ver-grade]");
verGrade.addEventListener("click", () => {
  const ligada = raiz.classList.toggle("sg-ver-grade");
  verGrade.setAttribute("aria-pressed", ligada);
  verGrade.textContent = ligada ? "Esconder grade" : "Ver grade";
});

const demoTexto = document.querySelector("[data-demo-texto]");
document.querySelector('[data-demo="texto"]').addEventListener("click", () => {
  trocarTexto(demoTexto, demoTexto.textContent === "Seguro Auto" ? "Seguro de Vida" : "Seguro Auto");
});

document.querySelector("[data-demonstracao]").addEventListener("cotacao:pronta", (e) => {
  e.target.querySelector(".mensagem--sucesso").textContent = "Aqui o WhatsApp abriria com a mensagem pronta";
});

// o quadro do celular mostra esta página com o menu aberto; com showModal() ele tiraria o foco da página
if (location.search === "?menu") menu.setAttribute("open", "");
