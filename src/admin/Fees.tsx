import { useState } from "react";
import { api } from "./api";
import {
  Button,
  ChargesEditor,
  Data,
  Field,
  Head,
  chargeRows,
  rowCharges,
  useAction,
} from "./ui";
export function FeesAndCharges() {
  return (
    <>
      <Head title="Fees and charges" />
      <div className="narrow">
        <Data path="/admin/pricing">
          {(d) => (
            <PricingForm
              key={JSON.stringify([
                d.deliveryFeePaise,
                d.freeDeliveryMinPaise,
                d.addItemsWindowMinutes,
                d.handlingFeePaise,
                d.extraCharges,
              ])}
              data={d}
            />
          )}
        </Data>
        <Data path="/admin/settings">
          {(d) => (
            <>
              <DeductionsForm value={d.refund_deductions?.value} />
              <TermsForm value={d.delivery_terms?.value} />
            </>
          )}
        </Data>
      </div>
    </>
  );
}
function NumberField({
  label,
  hint,
  value,
  onChange,
  step = "0.01",
  min = "0",
  max,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (v: string) => void;
  step?: string;
  min?: string;
  max?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <input
        aria-label={label}
        required
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </Field>
  );
}
const rupeesIn = (paise: number) => String(paise / 100);
const toPaise = (rupees: string) => Math.round(Number(rupees) * 100);
function PricingForm({ data }: { data: any }) {
  const [fee, setFee] = useState(rupeesIn(data.deliveryFeePaise));
  const [free, setFree] = useState(rupeesIn(data.freeDeliveryMinPaise));
  const [handling, setHandling] = useState(rupeesIn(data.handlingFeePaise));
  const [minutes, setMinutes] = useState(String(data.addItemsWindowMinutes));
  const [extra, setExtra] = useState(() => chargeRows(data.extraCharges));
  const { busy, run } = useAction();
  return (
    <form
      className="form-section"
      onSubmit={async (e) => {
        e.preventDefault();
        await run(
          () =>
            api.post("/admin/pricing", {
              deliveryFeePaise: toPaise(fee),
              freeDeliveryMinPaise: toPaise(free),
              handlingFeePaise: toPaise(handling),
              extraCharges: rowCharges(extra),
              addItemsWindowMinutes: Number(minutes),
            }),
          "Fees and charges updated",
        );
      }}
    >
      <h2>On every new order</h2>
      <NumberField label="Delivery fee (₹)" value={fee} onChange={setFee} />
      <NumberField
        label="Free delivery from (₹)"
        value={free}
        onChange={setFree}
      />
      <NumberField
        label="Handling fee (₹)"
        hint="0 means customers do not see it."
        value={handling}
        onChange={setHandling}
      />
      <h3 className="field-title">Other charges</h3>
      <ChargesEditor rows={extra} onChange={setExtra} addLabel="Add charge" />
      <NumberField
        label="Time to add items to an order (minutes)"
        value={minutes}
        onChange={setMinutes}
        step="1"
        min="1"
        max="240"
      />
      <Button type="submit" disabled={busy}>
        {busy ? "Saving…" : "Save fees and charges"}
      </Button>
    </form>
  );
}
function DeductionsForm({ value }: { value?: any[] }) {
  const [rows, setRows] = useState(() => chargeRows(value));
  const { busy, run } = useAction();
  return (
    <form
      className="form-section"
      onSubmit={async (e) => {
        e.preventDefault();
        await run(() =>
          api.put("/admin/settings/refund_deductions", {
            value: rowCharges(rows),
          }),
        );
      }}
    >
      <h2>Usual refund deductions</h2>
      <p className="muted">
        Filled in for you when you cancel a paid order. You can still change or
        remove each one there.
      </p>
      <ChargesEditor rows={rows} onChange={setRows} addLabel="Add deduction" />
      <Button type="submit" disabled={busy}>
        Save deductions
      </Button>
    </form>
  );
}
function TermsForm({ value }: { value?: string }) {
  const [text, setText] = useState(value ?? "");
  const { busy, run } = useAction();
  return (
    <form
      className="form-section"
      onSubmit={async (e) => {
        e.preventDefault();
        await run(() =>
          api.put("/admin/settings/delivery_terms", { value: text }),
        );
      }}
    >
      <h2>Delivery terms</h2>
      <Field
        label="Text customers read in the app"
        hint="Leave it empty to show nothing."
      >
        <textarea
          aria-label="Text customers read in the app"
          rows={8}
          maxLength={5000}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </Field>
      <Button type="submit" disabled={busy}>
        Save delivery terms
      </Button>
    </form>
  );
}
