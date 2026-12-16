import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import FilterBar from "./components/FilterBar.jsx";
import PatientList from "./components/PatientList.jsx";
import PatientForm from "./components/PatientForm.jsx";
import ConfirmDialog from "./components/ConfirmDialog.jsx";
import Toast from "./components/Toast.jsx";

const EMPTY_FILTERS = { search: "", ward: "", department: "", doctor: "" };

export default function App() {
  const [options, setOptions] = useState(null);
  const [patients, setPatients] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [formState, setFormState] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const refresh = () => setReloadKey((k) => k + 1);
  const closeToast = useCallback(() => setToast(null), []);
  const notify = (message, type = "success") => setToast({ message, type });

  useEffect(() => {
    const timer = setTimeout(() => setSearch(filters.search.trim()), 300);
    return () => clearTimeout(timer);
  }, [filters.search]);

  useEffect(() => {
    if (options) return;
    api.getOptions().then(setOptions).catch((err) => setLoadError(err.message));
  }, [options, reloadKey]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .listPatients({
        search,
        ward: filters.ward,
        department: filters.department,
        doctor: filters.doctor,
      })
      .then((data) => {
        if (cancelled) return;
        setPatients(data);
        setLoadError("");
      })
      .catch((err) => !cancelled && setLoadError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [search, filters.ward, filters.department, filters.doctor, reloadKey]);

  const changeFilter = (name, value) => setFilters((f) => ({ ...f, [name]: value }));
  const hasFilters = Object.values(filters).some(Boolean);

  async function handleSave(values) {
    const editing = formState.patient;
    if (editing) await api.updatePatient(editing.id, values);
    else await api.createPatient(values);
    setFormState(null);
    notify(editing ? "Patient updated." : "Patient added.");
    refresh();
  }

  async function handleDischarge(patient) {
    try {
      await api.dischargePatient(patient.id);
      notify(`${patient.name} marked as discharged.`);
      refresh();
    } catch (err) {
      notify(err.message, "error");
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await api.deletePatient(toDelete.id);
      notify(`${toDelete.name} deleted.`);
      setToDelete(null);
      refresh();
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>Patient Admission Management</h1>
          <p className="subtitle">Admit, track and discharge hospital patients.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setFormState({ patient: null })}
          disabled={!options}
        >
          + Add patient
        </button>
      </header>

      <main>
        <FilterBar
          filters={filters}
          options={options}
          onChange={changeFilter}
          onClear={() => setFilters(EMPTY_FILTERS)}
        />

        {loadError && (
          <div className="form-banner" role="alert">
            {loadError}{" "}
            <button type="button" className="link-btn" onClick={refresh}>
              Retry
            </button>
          </div>
        )}

        <p className="count" aria-live="polite">
          {!loading || patients.length > 0 ? `${patients.length} patient${patients.length === 1 ? "" : "s"}` : ""}
        </p>

        <PatientList
          patients={patients}
          loading={loading}
          hasFilters={hasFilters}
          onEdit={(patient) => setFormState({ patient })}
          onDischarge={handleDischarge}
          onDelete={setToDelete}
        />
      </main>

      {formState && options && (
        <PatientForm
          patient={formState.patient}
          options={options}
          onSave={handleSave}
          onClose={() => setFormState(null)}
        />
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete patient?"
          message={`This will permanently delete ${toDelete.name}. This cannot be undone.`}
          confirmLabel="Delete"
          busy={deleting}
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      )}

      <Toast toast={toast} onClose={closeToast} />
    </div>
  );
}
