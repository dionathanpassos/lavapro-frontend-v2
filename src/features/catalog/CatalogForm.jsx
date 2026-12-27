import { useLayoutEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X } from "lucide-react";
import { Input } from "../../components/Controls";
import { useFeedback } from "../../components/Feedback";

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(5, "O nome deve ter pelo menos 5 caracteres.")
    .max(100, "Use até 100 caracteres."),
  type: z.enum(["SERVICE", "PRODUCT"], { error: "Selecione o tipo." }),
  price: z
    .string()
    .trim()
    .min(1, "Preço é obrigatório.")
    .regex(
      /^(?:\d+(?:[,.]\d{1,2})?|[1-9]\d{0,2}(?:\.\d{3})+,\d{1,2})$/,
      "Informe o preço em reais, por exemplo 85,99.",
    )
    .transform((value) => {
      const normalized = value.includes(",")
        ? value.replaceAll(".", "").replace(",", ".")
        : value;
      const [whole, fraction = ""] = normalized.split(".");
      return Number(whole + fraction.padEnd(2, "0"));
    })
    .pipe(
      z.int("Confira o preço informado.").min(1, "O preço mínimo é R$ 0,01."),
    ),
  description: z.string().max(500, "A descrição deve ter até 500 caracteres."),
});
export function CatalogForm({ item, close, save }) {
  const editing = item.id != null;
  const original = {
    name: item.name ?? "",
    type: item.type ?? "",
    price: editing ? (item.price / 100).toFixed(2).replace(".", ",") : "",
    description: item.description ?? "",
  };
  const dialog = useRef(null);
  const { confirmRemoval } = useFeedback();
  const {
    register,
    setError,
    setFocus,
    handleSubmit,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: original,
  });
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
      await save(values);
    } catch (error) {
      const data = error.data;
      const fields = Object.entries(data?.fieldErrors ?? {}).filter(([key]) =>
        Object.hasOwn(original, key),
      );
      if (fields.length) {
        for (const [key, message] of fields)
          setError(key, { message: String(message) });
        setFocus(fields[0][0]);
      } else if (
        error.status === 400 &&
        /já existe .*com esse nome/i.test(data?.message)
      ) {
        setError("name", { message: data.message }, { shouldFocus: true });
      } else
        setError("root", {
          message:
            [400, 404].includes(error.status) &&
            typeof data?.message === "string"
              ? data.message
              : "Não foi possível salvar. Tente novamente.",
        });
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
            {editing ? "Editar item" : "Novo produto ou serviço"}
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
            required
            readOnly={isSubmitting}
            error={errors.name}
            {...register("name")}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="type" className="mb-2 block text-sm font-bold">
                Tipo
              </label>
              <select
                id="type"
                required
                disabled={isSubmitting}
                aria-invalid={!!errors.type}
                aria-describedby={errors.type ? "type-error" : undefined}
                {...register("type")}
                className="h-11 w-full rounded-control border border-support bg-surface px-3 aria-invalid:border-danger"
              >
                <option value="">Selecione</option>
                <option value="SERVICE">Serviço</option>
                <option value="PRODUCT">Produto</option>
              </select>
              {errors.type && (
                <p
                  id="type-error"
                  role="alert"
                  className="mt-2 text-sm font-semibold text-danger"
                >
                  {errors.type.message}
                </p>
              )}
            </div>
            <Input
              label="Preço (R$)"
              inputMode="decimal"
              placeholder="0,00"
              required
              readOnly={isSubmitting}
              error={errors.price}
              {...register("price")}
            />
          </div>
          <div>
            <label
              htmlFor="description"
              className="mb-2 block text-sm font-bold"
            >
              Descrição (opcional)
            </label>
            <textarea
              id="description"
              rows={4}
              readOnly={isSubmitting}
              aria-invalid={!!errors.description}
              aria-describedby="description-hint"
              {...register("description")}
              className="w-full rounded-control border border-support bg-surface p-3 aria-invalid:border-danger"
            />
            <p id="description-hint" className="text-sm text-support">
              {errors.description ? (
                <span role="alert" className="font-semibold text-danger">
                  {errors.description.message}
                </span>
              ) : (
                "Até 500 caracteres."
              )}
            </p>
          </div>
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
          <button
            className="action px-3"
            disabled={isSubmitting || (editing && !isDirty)}
          >
            {isSubmitting
              ? "Salvando…"
              : editing
                ? "Salvar alterações"
                : "Salvar item"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
