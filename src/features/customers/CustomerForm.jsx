import { useEffect, useLayoutEffect, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X } from "lucide-react";
import { Input } from "../../components/Controls";
import { useFeedback } from "../../components/Feedback";
import { formatPhone, phoneDigits } from "../../lib/format";

const schema = z.object({
  name: z.string().trim().min(1, "Informe o nome."),
  phone: z.string().regex(/^\d{10,11}$/, "Informe o telefone com DDD."),
});

function fieldMessages(error) {
  const data = error.data;
  const messages = {};
  for (const key of ["name", "phone"]) {
    const value = data?.fieldErrors?.[key];
    const text = Array.isArray(value) ? value[0] : value;
    if (typeof text === "string" && text) messages[key] = { message: text };
  }
  const message = data?.message ?? data;
  if (
    error.status === 400 &&
    /telefone em utiliza[cç][aã]o/i.test(
      messages.phone?.message ?? (typeof message === "string" ? message : ""),
    )
  ) {
    messages.phone = {
      type: "duplicate",
      message: "Este telefone já está cadastrado",
    };
  }
  if (!Object.keys(messages).length)
    messages.root = {
      message:
        error.status === 404
          ? "Cliente não encontrado"
          : "Não foi possível salvar. Tente novamente.",
    };
  return messages;
}

export function CustomerForm({ editor, close, save, lookup }) {
  const { customer, draft } = editor;
  const dialog = useRef(null);
  const { confirmRemoval } = useFeedback();
  const {
    register,
    control,
    setError,
    setFocus,
    getValues,
    reset,
    handleSubmit,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: customer?.name ?? "",
      phone: phoneDigits(customer?.phone),
    },
  });
  useEffect(() => {
    if (draft) reset(draft, { keepDefaultValues: true });
  }, [draft, reset]);
  useLayoutEffect(() => {
    const node = dialog.current;
    const viewport = window.visualViewport;
    function resize() {
      if (viewport)
        node.style.setProperty("--visible-height", viewport.height + "px");
    }
    resize();
    viewport?.addEventListener("resize", resize);
    node.showModal();
    setFocus("name");
    return () => {
      viewport?.removeEventListener("resize", resize);
      node.close();
    };
  }, [setFocus]);
  async function cancel() {
    if (
      !isSubmitting &&
      (!isDirty || (await confirmRemoval("Descartar alterações?", "Descartar")))
    )
      close();
  }
  async function submit(values) {
    try {
      await save({ id: customer?.id, values });
    } catch (error) {
      const messages = fieldMessages(error);
      for (const [key, message] of Object.entries(messages))
        setError(key, message);
      if (!messages.root) setFocus(messages.phone ? "phone" : "name");
    }
  }
  return (
    <dialog
      ref={dialog}
      aria-labelledby="editor-title"
      onCancel={(e) => {
        e.preventDefault();
        cancel();
      }}
      className="customer-editor m-auto h-dvh max-h-[var(--visible-height,100dvh)] w-full max-w-none bg-surface text-text shadow-xl backdrop:bg-overlay sm:h-auto sm:max-h-[min(90dvh,var(--visible-height,100dvh))] sm:max-w-lg sm:rounded-2xl"
    >
      <form
        onSubmit={handleSubmit(submit)}
        noValidate
        className="flex max-h-[inherit] flex-col p-5 sm:p-6"
      >
        <div className="flex items-center justify-between">
          <h2 id="editor-title" className="text-xl font-extrabold text-heading">
            {customer ? "Editar cliente" : "Novo cliente"}
          </h2>
          <button
            type="button"
            aria-label="Fechar"
            className="customer-btn"
            onClick={cancel}
          >
            <X size={18} />
          </button>
        </div>
        <div className="space-y-4 overflow-y-auto px-1 py-4">
          <Input
            label="Nome"
            autoComplete="name"
            readOnly={isSubmitting}
            required
            error={errors.name}
            {...register("name")}
          />
          <Controller
            name="phone"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                type="tel"
                autoComplete="tel-national"
                required
                readOnly={isSubmitting}
                label="Telefone"
                placeholder="(11) 90000-0000"
                value={formatPhone(field.value)}
                onChange={(e) => field.onChange(phoneDigits(e.target.value))}
                error={errors.phone}
              />
            )}
          />
          {errors.phone?.type === "duplicate" && (
            <button
              type="button"
              className="customer-btn"
              onClick={() => lookup(getValues())}
            >
              Buscar este número
            </button>
          )}
          {errors.root && (
            <p role="alert" className="text-danger">
              {errors.root.message}
            </p>
          )}
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            className="customer-btn"
            onClick={cancel}
            disabled={isSubmitting}
          >
            Cancelar
          </button>
          <button className="action px-3" disabled={isSubmitting}>
            {isSubmitting
              ? "Salvando…"
              : customer
                ? "Salvar alterações"
                : "Salvar cliente"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
