import {
  HiOutlineBanknotes,
  HiOutlineBriefcase,
  HiOutlineCalendarDays,
} from "react-icons/hi2";
import Stat from "./Stat";
import { HiOutlineChartBar } from "react-icons/hi";
import { useMemo } from "react";
import { formatCurrency } from "../../utils/helpers";

function Stats({ bookings, confirmStays, numDays, numCabins }) {
  const numBookings = bookings?.length ?? 0;

  const sales = useMemo(
    () => bookings?.reduce((acc, cur) => acc + cur.totalPrice, 0),
    [bookings],
  );
  const checkins = confirmStays?.length ?? 0;
  const occupation =
    useMemo(
      () => confirmStays?.reduce((acc, cur) => acc + cur.numNights, 0),
      [confirmStays],
    ) /
    (numDays * numCabins);

  return (
    <>
      <Stat
        title="Bookings"
        color="blue"
        icon={<HiOutlineBriefcase />}
        value={numBookings}
      />
      <Stat
        title="Sales"
        color="green"
        icon={<HiOutlineBanknotes />}
        value={formatCurrency(sales || 0)}
      />
      <Stat
        title="Check ins"
        color="indigo"
        icon={<HiOutlineCalendarDays />}
        value={checkins}
      />
      <Stat
        title="Occupancy rate"
        color="yellow"
        icon={<HiOutlineChartBar />}
        value={Math.round(occupation * 100) + "%"}
      />
    </>
  );
}

export default Stats;
