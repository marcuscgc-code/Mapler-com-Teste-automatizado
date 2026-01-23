// Arquivo: eventosService.js

export class EventosService {
    constructor(callback = null) {
      this.callback = callback;
    }
  
    // Alterei o nome do segundo parâmetro de 'erro' para 'dados'
    // pois pode ser uma mensagem de texto, um número ou um objeto de erro.
    notificar(tipo, dados) {
      if (this.callback) {
        // Envia para o main.js tratar (lá é que decidimos as cores e HTML)
        this.callback(tipo, dados);
      } else {
        // Fallback: Se não houver interface gráfica conectada, joga no console do navegador
        // de forma segura (verifica se é objeto antes de tentar ler linha)
        if (dados && typeof dados === 'object' && dados.linha) {
            console.error(`[${tipo}] Linha ${dados.linha}: ${dados.mensagem}`);
        } else {
            console.log(`[${tipo}]`, dados);
        }
      }
    }

    // Método extra útil: permite trocar quem escuta os eventos
    adicionarOuvinte(novoCallback) {
        this.callback = novoCallback;
    }
}