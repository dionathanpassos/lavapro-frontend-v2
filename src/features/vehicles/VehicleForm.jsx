import { useLayoutEffect, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X } from "lucide-react";
import { Input } from "../../components/Controls";
import { useFeedback } from "../../components/Feedback";
import { CustomerPicker } from "./CustomerPicker";
const labels = {
  plate: "Placa",
  model: "Modelo",
  brand: "Marca",
  color: "Cor",
  year: "Ano (opcional)",
};
const required = z.string().trim().min(1, "Campo obrigatório.");
const createSchema = z.object({
  plate: required,
  model: required,
  brand: required,
  color: required,
  year: z.union([
    z.literal(""),
    z.coerce.number().int("Informe um ano inteiro."),
  ]),
  customerId: z.int({ error: "Selecione um cliente." }),
});
const editSchema = createSchema
  .omit({ brand: true, year: true })
  .extend({ color: z.string().trim() });
export function VehicleForm({ editor, close, save }) {
  const { vehicle } = editor;
  const original = {
    plate: vehicle?.plate ?? "",
    model: vehicle?.model ?? "",
    brand: vehicle?.brand ?? "",
    color: vehicle?.color ?? "",
    year: vehicle?.year ?? "",
    customerId: vehicle?.customer.id,
  };
  const dialog = useRef(null);
  const { confirmRemoval } = useFeedback();
  const {
    register,
    control,
    setError,
    setFocus,
    handleSubmit,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    resolver: zodResolver(vehicle ? editSchema : createSchema),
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
    setFocus("plate");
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
    if (vehicle) {
      values = Object.fromEntries(
        Object.entries(values).filter(
          ([key, value]) => value !== original[key],
        ),
      );
      if (!Object.keys(values).length) return close();
      if (values.color === "")
        return setError(
          "color",
          { message: "Informe a cor." },
          { shouldFocus: true },
        );
    } else if (values.year === "") delete values.year;
    try {
      await save({ id: vehicle?.id, values });
    } catch (error) {
      const data = error.data;
      const fields = Object.entries(data?.fieldErrors ?? {}).filter(
        ([key]) => key in original,
      );
      if (fields.length) {
        for (const [key, message] of fields)
          setError(key, { message: String(message) });
        setFocus(fields[0][0] === "customerId" ? "plate" : fields[0][0]);
      } else if (error.status === 400 && /placa/i.test(data?.message)) {
        setError("plate", { message: data.message }, { shouldFocus: true });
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
            {vehicle ? "Editar veículo" : "Novo veículo"}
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
          <div className="grid grid-cols-2 gap-3">
            {Object.entries(labels).map(([key, label]) => (
              <div key={key} className={key === "plate" ? "col-span-2" : ""}>
                <Input
                  label={label}
                  required={key !== "year"}
                  type={key === "year" ? "number" : "text"}
                  autoComplete="off"
                  readOnly={
                    isSubmitting ||
                    (!!vehicle && ["brand", "year"].includes(key))
                  }
                  error={errors[key]}
                  {...register(key)}
                />
              </div>
            ))}
          </div>
          <Controller
            name="customerId"
            control={control}
            render={({ field }) => (
              <CustomerPicker
                initial={vehicle?.customer}
                onChange={field.onChange}
                disabled={isSubmitting}
                error={errors.customerId}
              />
            )}
          />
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
            disabled={isSubmitting || (!!vehicle && !isDirty)}
          >
            {isSubmitting
              ? "Salvando…"
              : vehicle
                ? "Salvar alterações"
                : "Salvar veículo"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
