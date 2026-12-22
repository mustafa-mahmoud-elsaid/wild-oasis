import { useSearchParams } from "react-router-dom";

import Spinner from "../../ui/Spinner";
import { useCabins } from "./useCabins";
import Menus from "../../ui/Menus";
import Table from "../../ui/Table";
import CabinRow from "./CabinRow";
import Empty from "../../ui/Empty";

function CabinTable() {
  const { isLoading, cabins } = useCabins();
  const [searchParams] = useSearchParams();

  if (isLoading) return <Spinner />;
  if (!cabins.length) return <Empty resourceName="cabins" />;

  const filters = {
    all: () => true,
    "no-discount": (cabin) => cabin.discount === 0,
    "with-discount": (cabin) => cabin.discount > 0,
  };

  const filterName = searchParams.get("discount");
  const filterFn = filters[filterName] ?? filters["all"];
  let filteredData = cabins.filter(filterFn);

  const sortBy = searchParams.get("sortBy");
  const [sortKey, direction] = sortBy?.split("-") ?? ["", ""];
  const modifier = direction === "asc" ? 1 : -1;
  const sortedCabins = sortBy
    ? filteredData.sort((a, b) => (a[sortKey] - b[sortKey]) * modifier)
    : filteredData;
  return (
    <Menus>
      <Table columns="0.6fr 1.8fr 2.2fr 1fr 1fr 1fr">
        <Table.Header>
          <div></div>
          <div>Cabin</div>
          <div>Capacity</div>
          <div>Price</div>
          <div>Discount</div>
          <div></div>
        </Table.Header>
        <Table.Body
          data={sortedCabins}
          render={(cabin) => <CabinRow cabin={cabin} key={cabin.id} />}
        />
      </Table>
    </Menus>
  );
}

export default CabinTable;
