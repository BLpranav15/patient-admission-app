export const NAME_PATTERN = /^[A-Za-z]+( [A-Za-z]+)*$/;

export function todayISO() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

const SELECT_LABELS = {
  gender: "Gender",
  ward: "Ward",
  department: "Department",
  doctor: "Doctor",
};

export function validatePatient(values) {
  const errors = {};

  const name = String(values.name || "").trim().replace(/\s+/g, " ");
  if (!name) errors.name = "Name is required.";
  else if (!NAME_PATTERN.test(name)) errors.name = "Name must contain letters only.";
  else if (name.length > 100) errors.name = "Name must be 100 characters or fewer.";

  const age = String(values.age ?? "").trim();
  if (!age) errors.age = "Age is required.";
  else if (!/^-?\d+$/.test(age)) errors.age = "Age must be a whole number.";
  else if (Number(age) < 0 || Number(age) > 120) errors.age = "Age must be between 0 and 120.";

  Object.entries(SELECT_LABELS).forEach(([field, label]) => {
    if (!values[field]) errors[field] = `${label} is required.`;
  });

  if (!values.admission_date) errors.admission_date = "Admission date is required.";
  else if (values.admission_date > todayISO()) {
    errors.admission_date = "Admission date cannot be in the future.";
  }

  return errors;
}
