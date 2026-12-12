// Miroir de engine/src/app/schemas/chat_input.py et chat_output.py.

// Ce qui entre dans le modele (1 a 2000 caracteres, verifie par le backend).
export interface ChatInput {
  message: string
}

// Ce que le modele renvoie.
export interface ChatOutput {
  answer: string
}
