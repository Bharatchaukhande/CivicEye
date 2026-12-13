import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import api from "../../api/axios";

export default function LocationFilter({ onAreaChange }) {
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [areas, setAreas] = useState([]);

  const [countryId, setCountryId] = useState("");
  const [stateId, setStateId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [areaId, setAreaId] = useState("");

  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/locations/countries")
      .then((res) => setCountries(res.data))
      .catch(() => setError("Unable to load countries."));
  }, []);

  useEffect(() => {
    if (!countryId) return;

    let ignore = false;

    api.get(`/locations/states/${countryId}`)
      .then((res) => {
        if (!ignore) setStates(res.data);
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
      .then((res) => {
        if (!ignore) setDistricts(res.data);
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

    api.get(`/locations/areas/${districtId}`)
      .then((res) => {
        if (!ignore) setAreas(res.data);
      })
      .catch(() => {
        if (!ignore) setError("Unable to load areas.");
      });

    return () => {
      ignore = true;
    };
  }, [districtId]);

  const selectClass =
    "min-w-0 rounded-full border border-border bg-input px-3 py-2 text-sm outline-none focus:border-accent";

  function reset() {
    setCountryId("");
    setStateId("");
    setDistrictId("");
    setAreaId("");
    setStates([]);
    setDistricts([]);
    setAreas([]);
    setError("");
    onAreaChange("");
  }

  return (
    <div className="border-b border-border py-4">

      <div className="mb-3 flex items-center gap-2 text-sm text-muted">
        <MapPin size={17} />
        Filter by location
      </div>

      <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">

        <select
          value={countryId}
          className={selectClass}
          onChange={(e) => {
            setCountryId(e.target.value);
            setStateId("");
            setDistrictId("");
            setAreaId("");
            setStates([]);
            setDistricts([]);
            setAreas([]);
            setError("");
            onAreaChange("");
          }}
        >
          <option value="">Country</option>

          {countries.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>

        <select
          value={stateId}
          disabled={!countryId}
          className={selectClass}
          onChange={(e) => {
            setStateId(e.target.value);
            setDistrictId("");
            setAreaId("");
            setDistricts([]);
            setAreas([]);
            setError("");
            onAreaChange("");
          }}
        >
          <option value="">State</option>

          {states.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>

        <select
          value={districtId}
          disabled={!stateId}
          className={selectClass}
          onChange={(e) => {
            setDistrictId(e.target.value);
            setAreaId("");
            setAreas([]);
            setError("");
            onAreaChange("");
          }}
        >
          <option value="">District</option>

          {districts.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>

        <select
          value={areaId}
          disabled={!districtId}
          className={selectClass}
          onChange={(e) => {
            setAreaId(e.target.value);
            onAreaChange(e.target.value);
          }}
        >
          <option value="">Area</option>

          {areas.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>

      </div>

      {countryId && (
        <button
          onClick={reset}
          className="mt-3 text-xs text-accent hover:underline"
        >
          Clear filters
        </button>
      )}

      {error && (
        <p className="mt-2 text-sm text-red-500">
          {error}
        </p>
      )}

    </div>
  );
}