import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate, Navigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Eye,
  EyeOff,
  CircleAlert,
  CircleCheck,
  ArrowRight,
} from "lucide-react";
import { Input, Button } from "../../components/Controls";
import { Layout } from "./Layout";
import { company, credentials, personal, failure } from "./model";
import { useAccess } from "./useAccess";

export function Welcome({ token, setToken }) {
  if (!token) return <Navigate replace to="/login" />;
  return (
    <Layout title="Boas-vindas ao LavaPro">
      <p className="mb-6 mt-2 text-support">Você entrou na sua conta.</p>
      <Button onClick={() => setToken(null)}>Sair</Button>
    </Layout>
  );
}

export function Access({ signup = false, setToken }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [created, setCreated] = useState(
    () => !signup && location.state?.created,
  );
  const [second, setSecond] = useState(false);
  const [visible, setVisible] = useState(false);
  const [copy, setCopy] = useState(false);
  const own = useRef("");
  const step = useRef(null);
  const notice = useRef(null);
  const [rule, setRule] = useState(null);
  const [problem, setProblem] = useState(null);
  const mutation = useAccess(signup);
  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    setFocus,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(signup ? (second ? company : personal) : credentials),
    mode: "onTouched",
    defaultValues: {
      email: created || "",
      password: "",
      name: "",
      companyName: "",
      companyEmail: "",
    },
  });
  const busy = mutation.isPending || isSubmitting;
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    if (created) navigate("/login", { replace: true, state: null });
  }, [created, navigate]);
  useEffect(() => {
    if (busy) return;
    if (problem?.fields) setFocus(Object.keys(problem.fields)[0]);
    else if (problem || created) notice.current?.focus();
  }, [problem, created, busy, setFocus]);
  function changeStep(next) {
    setVisible(false);
    setProblem(null);
    setSecond(next);
    requestAnimationFrame(() => step.current?.focus());
  }
  function sync(checked) {
    if (checked) own.current = getValues("companyEmail");
    setCopy(checked);
    setValue("companyEmail", checked ? getValues("email") : own.current, {
      shouldValidate: checked || !!own.current,
    });
  }
  function submit(values) {
    if (signup && !second) {
      if (rule && Array.from(values.password).length < rule) {
        setError(
          "password",
          { message: "Use pelo menos " + rule + " caracteres." },
          { shouldFocus: true },
        );
        return;
      }
      if (copy) setValue("companyEmail", values.email);
      changeStep(true);
      return;
    }
    setCreated(false);
    setProblem(null);
    const payload = signup
      ? { ...personal.parse(getValues()), ...values }
      : values;
    mutation.mutate(payload, {
      onSuccess(token) {
        if (signup)
          navigate("/login", {
            replace: true,
            state: { created: payload.email },
          });
        else {
          setToken(token);
          navigate("/app", { replace: true });
        }
      },
      onError(error) {
        setVisible(false);
        const result = failure(
          error,
          signup,
          payload.email === payload.companyEmail,
        );
        if (result.fields) {
          const minimum = result.fields.password?.match(
            /^Use pelo menos (\d+) caracteres/,
          );
          if (minimum) setRule(Number(minimum[1]));
          if (Object.keys(result.fields).some((key) => key in personal.shape))
            setSecond(false);
          if (copy && result.fields.companyEmail) setCopy(false);
          for (const [key, message] of Object.entries(result.fields))
            setError(key, { message });
        }
        setProblem(result);
        mutation.reset();
      },
    });
  }
  function field(name, label, autoComplete, type = "text", last = false) {
    const password = name === "password";
    return (
      <Input
        key={name}
        label={label}
        {...register(name)}
        type={password && visible ? "text" : type}
        autoComplete={autoComplete}
        aria-required="true"
        enterKeyHint={last ? "go" : "next"}
        readOnly={name === "companyEmail" && copy}
        error={errors[name]}
        help={
          signup && password
            ? "Use uma senha exclusiva para o LavaPro." +
              (rule ? " Mínimo de " + rule + " caracteres." : "")
            : null
        }
      >
        {password && (
          <button
            type="button"
            className="absolute inset-y-0 right-0 grid size-11 place-items-center rounded-control text-support hover:text-heading"
            aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setVisible(!visible)}
          >
            {visible ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        )}
      </Input>
    );
  }
  const message =
    problem?.message ||
    (created && "Conta criada. Digite sua senha para entrar.");
  const progress = signup ? "Criando conta…" : "Entrando…";
  return (
    <Layout title={signup ? "Criar conta" : "Entrar no LavaPro"}>
      {signup ? (
        <div className="mt-4">
          <h2
            tabIndex={-1}
            ref={step}
            aria-live="polite"
            className="font-bold text-heading"
          >
            {second
              ? "Etapa 2 de 2 · Seu lava-rápido"
              : "Etapa 1 de 2 · Seu acesso"}
          </h2>
          <div className="mt-2 grid grid-cols-2 gap-2" aria-hidden>
            <span className="h-1 rounded-full bg-primary" />
            <span
              className={
                second ? "rounded-full bg-primary" : "rounded-full bg-border"
              }
            />
          </div>
        </div>
      ) : (
        <p className="mt-2 text-support">
          Use o e-mail e a senha da sua conta.
        </p>
      )}
      {message && (
        <div
          ref={notice}
          tabIndex={-1}
          role={created ? "status" : "alert"}
          className={`mt-4 flex gap-2 rounded-control border p-3 text-sm font-semibold ${created ? "text-success" : "text-danger"}`}
        >
          {created ? (
            <CircleCheck className="shrink-0" size={20} />
          ) : (
            <CircleAlert className="shrink-0" size={20} />
          )}
          {message}
        </div>
      )}
      <form
        className="mt-6"
        noValidate
        onSubmit={(e) => {
          if (busy) e.preventDefault();
          else handleSubmit(submit)(e);
        }}
      >
        <fieldset disabled={mutation.isPending} className="min-w-0 space-y-4">
          {second ? (
            <>
              {field("companyName", "Nome do lava-rápido", "organization")}
              <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={copy}
                  onChange={(e) => sync(e.target.checked)}
                  className="size-5 accent-primary"
                />
                Usar meu e-mail de acesso
              </label>
              {field(
                "companyEmail",
                "E-mail do lava-rápido",
                "section-company email",
                "email",
                true,
              )}
            </>
          ) : (
            <>
              {signup && field("name", "Seu nome", "name")}
              {field(
                "email",
                signup ? "E-mail de acesso" : "E-mail",
                "username",
                "email",
              )}
              {field(
                "password",
                signup ? "Crie uma senha" : "Senha",
                signup ? "new-password" : "current-password",
                "password",
                true,
              )}
            </>
          )}
          <div className="pt-2">
            <Button type="submit" busy={mutation.isPending}>
              {mutation.isPending
                ? progress
                : signup
                  ? second
                    ? "Criar conta"
                    : "Continuar"
                  : "Entrar"}
              {!mutation.isPending && <ArrowRight size={18} aria-hidden />}
            </Button>
          </div>
          {second && (
            <button
              type="button"
              className="back w-full disabled:text-support"
              onClick={() => changeStep(false)}
            >
              Voltar
            </button>
          )}
        </fieldset>
        <span role="status" className="sr-only">
          {mutation.isPending && progress}
        </span>
      </form>
      <p className="mt-4 flex flex-wrap items-center justify-center gap-x-2 text-sm text-support">
        {signup ? "Já tem conta?" : "Ainda não tem conta?"}
        <Link to={signup ? "/login" : "/register"}>
          {signup ? "Entrar" : "Criar conta"}
        </Link>
      </p>
    </Layout>
  );
}
