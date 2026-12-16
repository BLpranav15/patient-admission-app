function formatDate(iso) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function PatientList({ patients, loading, hasFilters, onEdit, onDischarge, onDelete }) {
  if (loading && patients.length === 0) {
    return <div className="empty">Loading patients...</div>;
  }
  if (patients.length === 0) {
    return (
      <div className="empty">
        {hasFilters ? "No patients match your search or filters." : "No patients yet. Click Add patient to admit one."}
      </div>
    );
  }

  return (
    <div className={`table-wrap ${loading ? "is-loading" : ""}`}>
      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Age</th>
            <th>Gender</th>
            <th>Ward</th>
            <th>Department</th>
            <th>Doctor</th>
            <th>Admitted on</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {patients.map((p) => (
            <tr key={p.id}>
              <td data-label="Name" className="name-cell">{p.name}</td>
              <td data-label="Age">{p.age}</td>
              <td data-label="Gender">{p.gender}</td>
              <td data-label="Ward">{p.ward}</td>
              <td data-label="Department">{p.department}</td>
              <td data-label="Doctor">{p.doctor}</td>
              <td data-label="Admitted on">{formatDate(p.admission_date)}</td>
              <td data-label="Status">
                <span className={`badge ${p.status === "Admitted" ? "badge-admitted" : "badge-discharged"}`}>
                  {p.status}
                </span>
              </td>
              <td className="actions">
                <button type="button" className="btn btn-sm" onClick={() => onEdit(p)}>
                  Edit
                </button>
                {p.status === "Admitted" && (
                  <button type="button" className="btn btn-sm btn-outline" onClick={() => onDischarge(p)}>
                    Discharge
                  </button>
                )}
                <button type="button" className="btn btn-sm btn-danger-outline" onClick={() => onDelete(p)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
