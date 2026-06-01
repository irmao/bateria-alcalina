export function header(){
  return `
  <header class="site-header">
    <div class="container header-inner">
      <h1 class="logo">Bateria Alcalina</h1>
      <button class="nav-toggle" aria-label="Abrir menu">Menu</button>
      <nav class="nav">
        <a href="index.html">Início</a>
        <a href="bateria.html">A Bateria</a>
        <a href="bloco.html">O Bloco</a>
        <a href="musicas.html">Músicas</a>
        <a href="ritmos.html">Ritmos</a>
        <a href="carnaval.html">Carnaval</a>
        <a href="ensaios.html">Ensaios</a>
        <a href="agenda.html">Agenda</a>
        <a href="galeria.html">Galeria</a>
        <a href="contato.html" class="cta">Contato</a>
      </nav>
    </div>
  </header>`;
}

export function footer(){
  return `
  <footer class="site-footer">
    <div class="container footer-inner">
      <div>© Bateria Alcalina</div>
      <div>
        <a href="https://www.instagram.com/bateriaalcalina" target="_blank" rel="noopener">Instagram</a>
        <a href="https://www.facebook.com/bateria.alcalina" target="_blank" rel="noopener">Facebook</a>
        <a href="https://www.youtube.com" target="_blank" rel="noopener">YouTube</a>
      </div>
    </div>
  </footer>`;
}