export default function FilterBar({ filters, options, onChange, onClear }) {
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <section className="filters" aria-label="Search and filters">
      <div className="field filters-search">
        <label htmlFor="search">Search by name</label>
        <input
          id="search"
          type="search"
          placeholder="Type a patient name"
          value={filters.search}
          onChange={(e) => onChange("search", e.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="f-ward">Ward</label>
        <select id="f-ward" value={filters.ward} onChange={(e) => onChange("ward", e.target.value)}>
          <option value="">All wards</option>
          {options?.wards.map((w) => (
            <option key={w}>{w}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="f-dept">Department</label>
        <select
          id="f-dept"
          value={filters.department}
          onChange={(e) => onChange("department", e.target.value)}
        >
          <option value="">All departments</option>
          {options?.departments.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="f-doctor">Doctor</label>
        <select
          id="f-doctor"
          value={filters.doctor}
          onChange={(e) => onChange("doctor", e.target.value)}
        >
          <option value="">All doctors</option>
          {options?.doctors.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
      </div>
      <button type="button" className="btn filters-clear" onClick={onClear} disabled={!hasFilters}>
        Clear filters
      </button>
    </section>
  );
}
