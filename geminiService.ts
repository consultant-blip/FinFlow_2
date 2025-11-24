import { GoogleGenAI } from "@google/genai";

export const analyzeDocument = async (base64Data: string, mimeType: string): Promise<string> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      console.error("API Key missing in environment variables.");
      return "Errore: API Key mancante. Impossibile eseguire l'analisi.";
    }

    const ai = new GoogleGenAI({ apiKey });
    
    // We use gemini-2.5-flash for efficiency with documents and good analysis capabilities
    const modelId = "gemini-2.5-flash";

    const prompt = `
      Agisci come un analista finanziario senior esperto in valutazione del merito creditizio per aziende (PMI).
      
      Il tuo compito è analizzare il documento fornito (che potrebbe essere un bilancio, una visura camerale, un modello unico o un estratto conto) e produrre una sintesi per determinare la bancabilità del cliente.

      Restituisci un report strutturato esattamente con questi punti:
      
      1. **Valutazione Sintetica Bancabilità**: (Indica chiaramente: ALTA, MEDIA, o BASSA)
      2. **Punti di Forza**: (Elenco puntato dei principali indicatori positivi rilevati nel documento)
      3. **Criticità e Punti di Attenzione**: (Elenco puntato dei rischi, es. perdite, debiti elevati, patrimonio netto negativo, calo fatturato)
      4. **Conclusione**: Un breve parere discorsivo (max 2 righe) sull'opportunità di procedere con la pratica.

      Se il documento non è leggibile o non contiene dati finanziari rilevanti, indicalo chiaramente.
    `;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data
            }
          },
          { text: prompt }
        ]
      }
    });

    return response.text || "Il modello non ha restituito alcuna analisi. Riprova o verifica il documento.";

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "Si è verificato un errore durante l'analisi del documento. Assicurati che il file sia un PDF o un'immagine leggibile e riprova.";
  }
};