import { createContext, useContext, useEffect, useRef, useState } from "react";
const Feedback = createContext(null);
/** Fornece notificações e confirmação assíncrona para ações destrutivas. */
export function useFeedback() {
  const value = useContext(Feedback);
  if (!value) throw new Error("FeedbackProvider ausente");
  return value;
}
export function FeedbackProvider({ children }) {
  const [message, setMessage] = useState(null);
  const [prompt, setPrompt] = useState("");
  const dialog = useRef(null);
  const pending = useRef(null);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 4500);
    return () => clearTimeout(timer);
  }, [message]);
  function confirmRemoval(description, label = "Excluir") {
    if (pending.current) return Promise.resolve(false);
    setPrompt({ description, label });
    return new Promise((resolve) => {
      pending.current = resolve;
      dialog.current.showModal();
    });
  }
  function finish(accepted) {
    pending.current?.(accepted);
    pending.current = null;
    dialog.current.close();
  }
  return (
    <Feedback.Provider
      value={{
        toast: (text, type = "success") => setMessage({ text, type }),
        confirmRemoval,
      }}
    >
      {children}
      <div
        role="status"
        aria-live="polite"
        className="fixed inset-x-5 bottom-5 z-50 mx-auto w-fit max-w-full"
      >
        {message && (
          <p
            className={`rounded-control px-5 py-3 text-surface ${message.type === "error" ? "bg-danger" : "bg-success"}`}
          >
            {message.text}
          </p>
        )}
      </div>
      <dialog
        ref={dialog}
        aria-labelledby="confirmation"
        onCancel={() => finish(false)}
        className="m-auto w-96 max-w-[90vw] rounded-card bg-surface p-6 text-text backdrop:bg-overlay"
      >
        <h2
          id="confirmation"
          className="[overflow-wrap:anywhere] text-xl font-bold"
        >
          {prompt.description}
        </h2>
        <div className="mt-6 flex flex-wrap justify-end gap-4">
          <button className="min-h-11 px-3" onClick={() => finish(false)}>
            Cancelar
          </button>
          <button className="action bg-danger" onClick={() => finish(true)}>
            {prompt.label}
          </button>
        </div>
      </dialog>
    </Feedback.Provider>
  );
}
