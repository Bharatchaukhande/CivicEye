
import PlaceSearch from "./PlaceSearch";
import { useEffect, useMemo, useState } from "react";
import { MapPin, Search, ChevronDown, Check } from "lucide-react";
import api from "../../api/axios";

const inputClass =
  "w-full rounded-xl border border-border bg-input px-4 py-3 text-sm outline-none focus:border-accent";

function SearchableSelect({
  items,
  value,
  onChange,
  placeholder,
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selected = items.find(
    (item) => String(item.id) === String(value)
  );

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();

    return items.filter((item) =>
      item.name.toLowerCase().includes(search)
    );
  }, [items, query]);

  useEffect(() => {
    setOpen(false);
    setQuery("");
  }, [disabled, value, items]);

  return (
    <div
      className="relative"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setOpen(false);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <button
        type="button"
        disabled={disabled}
        aria-expanded={open}
        className={`${inputClass} flex items-center justify-between gap-2 text-left disabled:opacity-50`}
        onClick={() => {
          setOpen(!open);
          setQuery("");
        }}
      >
        <span className="truncate">
          {selected?.name || placeholder}
        </span>

        <ChevronDown size={16} className="shrink-0" />
      </button>

      {open && !disabled && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 rounded-xl border border-border bg-input shadow-xl">
          <div className="flex items-center gap-2 border-b border-border px-3 py-2">
            <Search size={16} />

            <input
              autoFocus
              type="text"
              value={query}
              placeholder={`Search ${placeholder.replace("Select ", "").toLowerCase()}...`}
              className="w-full bg-transparent py-2 text-sm outline-none"
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.preventDefault();
              }}
            />
          </div>

          <div className="max-h-60 overflow-y-auto p-1">
            {filtered.slice(0, 100).map((item) => (
              <button
                key={item.id}
                type="button"
                className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-accent/10"
                onClick={() => {
                  onChange(String(item.id));
                  setOpen(false);
                  setQuery("");
                }}
              >
                <span>{item.name}</span>

                {String(item.id) === String(value) && (
                  <Check size={16} className="shrink-0 text-accent" />
                )}
              </button>
            ))}

            {filtered.length === 0 && (
              <p className="p-4 text-center text-sm opacity-60">
                No locations found.
              </p>
            )}
          </div>

          <div className="border-t border-border px-3 py-2 text-xs opacity-60">
            {filtered.length > 100
              ? `Showing 100 of ${filtered.length}. Type to narrow results.`
              : `${filtered.length} locations found`}
          </div>
        </div>
      )}
    </div>
  );
}

export default function LocationSelector({ onAreaChange }) {
  const [searchMode, setSearchMode] = useState(false);
  const [chosen, setChosen] = useState(null);

  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [areas, setAreas] = useState([]);

  const [countryId, setCountryId] = useState("");
  const [stateId, setStateId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [areaId, setAreaId] = useState("");

  const [error, setError] = useState("");
  const [loadingAreas, setLoadingAreas] = useState(false);

  useEffect(() => {
    let ignore = false;

    api.get("/locations/countries")
      .then(({ data }) => {
        if (ignore) return;

        setCountries(data);

        const india = data.find(
          (item) => item.name.toLowerCase() === "india"
        );

        if (india) setCountryId(String(india.id));
      })
      .catch(() => {
        if (!ignore) setError("Unable to load countries.");
      });

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (!countryId) return;

    let ignore = false;

    api.get(`/locations/states/${countryId}`)
      .then(({ data }) => {
        if (!ignore) setStates(data);
      })
      .catch(() => {
        if (!ignore) setError("Unable to load states.");
      });

    return () => {
      ignore = true;
    };
  }, [countryId]);

  useEffect(() => {
    if (!stateId) return;

    let ignore = false;

    api.get(`/locations/districts/${stateId}`)
      .then(({ data }) => {
        if (!ignore) setDistricts(data);
      })
      .catch(() => {
        if (!ignore) setError("Unable to load districts.");
      });

    return () => {
      ignore = true;
    };
  }, [stateId]);

  useEffect(() => {
    if (!districtId) return;

    let ignore = false;
    setLoadingAreas(true);

    api.get(`/locations/areas/${districtId}`)
      .then(({ data }) => {
        if (!ignore) setAreas(data);
      })
      .catch(() => {
        if (!ignore) setError("Unable to load areas.");
      })
      .finally(() => {
        if (!ignore) setLoadingAreas(false);
      });

    return () => {
      ignore = true;
    };
  }, [districtId]);

  function changeCountry(id) {
    setCountryId(id);
    setStateId("");
    setDistrictId("");
    setAreaId("");
    setStates([]);
    setDistricts([]);
    setAreas([]);
    setLoadingAreas(false);
    setError("");
    onAreaChange(null);
  }

  function changeState(id) {
    setStateId(id);
    setDistrictId("");
    setAreaId("");
    setDistricts([]);
    setAreas([]);
    setLoadingAreas(false);
    setError("");
    onAreaChange(null);
  }

  function changeDistrict(id) {
    setDistrictId(id);
    setAreaId("");
    setAreas([]);
    setError("");
    onAreaChange(null);
  }

  function changeArea(id) {
    setAreaId(id);
    onAreaChange(id ? Number(id) : null);
  }

  return (
    <div className="space-y-3">
      <h2 className="flex items-center gap-2 text-sm font-semibold">
        <MapPin size={18} />
        Location
      </h2>

      <button
        type="button"
        className="text-sm text-accent underline"
        onClick={() => {
          setSearchMode(!searchMode);
          setChosen(null);
          setAreaId("");
          setError("");
          onAreaChange(null);
        }}
      >
        {searchMode
          ? "Use existing area list"
          : "Search anywhere in India"}
      </button>

      {searchMode ? (
        <>
          <PlaceSearch
            onSelect={(p) => {
              setChosen(p);
              onAreaChange(p.id);
            }}
          />

          {chosen && (
            <p className="text-sm">
              Selected: {chosen.label}
            </p>
          )}
        </>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SearchableSelect
            items={countries}
            value={countryId}
            onChange={changeCountry}
            placeholder="Select country"
          />

          <SearchableSelect
            items={states}
            value={stateId}
            onChange={changeState}
            placeholder="Select state"
            disabled={!countryId}
          />

          <SearchableSelect
            items={districts}
            value={districtId}
            onChange={changeDistrict}
            placeholder="Select district"
            disabled={!stateId}
          />

          <SearchableSelect
            items={areas}
            value={areaId}
            onChange={changeArea}
            placeholder={
              loadingAreas
                ? "Loading areas..."
                : "Select area"
            }
            disabled={!districtId || loadingAreas}
          />

          {districtId && !loadingAreas && (
            <p className="text-xs opacity-60 sm:col-span-2">
              {areas.length.toLocaleString("en-IN")} areas available
              in this district.
            </p>
          )}
        </div>
      )}

      {error && (
        <p className="text-xs text-red-500">{error}</p>
      )}
    </div>
  );
}
