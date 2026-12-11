class classMenuPersonalizado extends HTMLElement {
 static get observedAttributes() { return ["ruta"]; }

    attributeChangedCallback(name, oldVal, newVal) {
        if (name === "ruta") this.cargar(newVal);
    }
      
    async cargar(ruta) {
        const html = await fetch(ruta).then(r => r.text());
          this.innerHTML = html;
        const img = this.querySelector(".imagenPrincipal");
        const ROOT = location.origin + "/SIAM";

        img.src = new URL("images/Logo_pass_bueno.svg", ROOT + "/").href;
         const tooltipTriggerLis = document.querySelectorAll('[data-bs-toggle="tooltip"]');
        tooltipTriggerLis.forEach(el => {
        new bootstrap.Tooltip(el);
});
    }
       
    
}

