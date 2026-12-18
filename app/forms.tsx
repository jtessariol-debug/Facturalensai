import { useForm } from "react-hook-form";
import { Button } from "./button";
import { Row } from "./core";
export type Schema = Record<string, string | string[]>;
export function Form({
  fields,
  initial = {},
  submit,
  title = "Guardar",
}: {
  fields: Schema;
  initial?: Row;
  submit: (values: Row) => void;
  title?: string;
}) {
  const { register, handleSubmit } = useForm({ defaultValues: initial });
  return (
    <form onSubmit={handleSubmit((v) => submit(v))}>
      <div className="grid2">
        {Object.entries(fields).map(([k, t]) => {
          const props = {
            required: !k.endsWith("?"),
            ...register(k, { valueAsNumber: t === "number" || t === "int" }),
          };
          return (
            <label key={k}>
              {k.endsWith("?") ? k.slice(0, -1) + " (opcional)" : k}
              {Array.isArray(t) ? (
                <select {...props}>
                  {t.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              ) : (
                <input
                  {...props}
                  type={t === "int" ? "number" : t}
                  min={t === "int" ? 1 : t === "number" ? 0 : undefined}
                  step={t === "int" ? 1 : "any"}
                  maxLength={250}
                />
              )}
            </label>
          );
        })}
      </div>
      <Button>{title}</Button>
    </form>
  );
}
