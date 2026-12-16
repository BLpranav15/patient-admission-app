import { useEffect, useState } from "react";
import { validatePatient, todayISO } from "../validation";

const EMPTY = {
  name: "",
  age: "",
  gender: "",
  ward: "",
  department: "",
  doctor: "",
  admission_date: "",
  status: "Admitted",
};

function Field({ id, label, error, children }) {
  return (
    <div className={`field ${error ? "field-error" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error && (
        <p className="error-text" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default function PatientForm({ patient, options, onSave, onClose }) {
  const isEdit = Boolean(patient);
  const [values, setValues] = useState(
    patient ? { ...EMPTY, ...patient, age: String(patient.age) } : EMPTY
  );
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && !saving && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [saving, onClose]);

  function handleChange(e) {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((er) => ({ ...er, [name]: "" }));
    setFormError("");
  }

  function handleBlur(e) {
    const { name } = e.target;
    setErrors((er) => ({ ...er, [name]: validatePatient(values)[name] || "" }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validatePatient(values);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      setFormError("Please fix the highlighted fields.");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      await onSave({
        name: values.name.trim().replace(/\s+/g, " "),
        age: Number(values.age),
        gender: values.gender,
        ward: values.ward,
        department: values.department,
        doctor: values.doctor,
        admission_date: values.admission_date,
        status: values.status,
      });
    } catch (err) {
      setErrors((prev) => ({ ...prev, ...(err.fieldErrors || {}) }));
      setFormError(err.message);
      setSaving(false);
    }
  }

  const select = (name, label, list, placeholder) => (
    <Field id={name} label={label} error={errors[name]}>
      <select
        id={name}
        name={name}
        value={values[name]}
        onChange={handleChange}
        onBlur={handleBlur}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `${name}-error` : undefined}
      >
        <option value="">{placeholder}</option>
        {list.map((item) => (
          <option key={item}>{item}</option>
        ))}
      </select>
    </Field>
  );

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && !saving && onClose()}>
      <form className="dialog" onSubmit={handleSubmit} noValidate role="dialog" aria-modal="true" aria-labelledby="form-title">
        <h2 id="form-title">{isEdit ? "Edit patient" : "Add patient"}</h2>

        {formError && <div className="form-banner" role="alert">{formError}</div>}

        <div className="form-grid">
          <Field id="name" label="Name" error={errors.name}>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="off"
              placeholder="Full name"
              value={values.name}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "name-error" : undefined}
            />
          </Field>

          <Field id="age" label="Age" error={errors.age}>
            <input
              id="age"
              name="age"
              type="number"
              inputMode="numeric"
              placeholder="0 to 120"
              value={values.age}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(errors.age)}
              aria-describedby={errors.age ? "age-error" : undefined}
            />
          </Field>

          {select("gender", "Gender", options.genders, "Select gender")}
          {select("ward", "Ward", options.wards, "Select ward")}
          {select("department", "Department", options.departments, "Select department")}
          {select("doctor", "Doctor", options.doctors, "Select doctor")}

          <Field id="admission_date" label="Admission date" error={errors.admission_date}>
            <input
              id="admission_date"
              name="admission_date"
              type="date"
              max={todayISO()}
              value={values.admission_date}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(errors.admission_date)}
              aria-describedby={errors.admission_date ? "admission_date-error" : undefined}
            />
          </Field>

          {isEdit && select("status", "Status", options.statuses, "Select status")}
        </div>

        <div className="dialog-actions">
          <button type="button" className="btn" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving..." : isEdit ? "Save changes" : "Add patient"}
          </button>
        </div>
      </form>
    </div>
  );
}
