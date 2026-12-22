import { useSearchParams } from "react-router-dom";
import Select from "./Select";

function SortBy({ options }) {
  const sortField = "sortBy";
  const [searchParams, setSearchParams] = useSearchParams();

  const selectValue = searchParams.get(sortField) || options.at(0).value;
  function handleChange(e) {
    searchParams.set(sortField, e.target.value);
    setSearchParams(searchParams);
  }
  return (
    <Select
      options={options}
      value={selectValue}
      onChange={handleChange}
      type="white"
    />
  );
}

export default SortBy;
