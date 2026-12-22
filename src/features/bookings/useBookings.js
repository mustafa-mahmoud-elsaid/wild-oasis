import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getBookings, getBookingsCount } from "../../services/apiBookings";
import { useSearchParams } from "react-router-dom";
import { PAGE_SIZE } from "../../utils/constants";
import { useEffect, useMemo } from "react";

// function useBookings() {
//   const queryClient = useQueryClient();
//   const [searchParams] = useSearchParams();
//   const filterValue = searchParams.get("status");
//   const sortByRaw = searchParams.get("sortBy");

//   const filter =
//     !filterValue || filterValue === "all"
//       ? null
//       : { field: "status", value: filterValue, method: "eq" };

//   const { data: bookingsCount } = useQuery({
//     queryKey: ["bookings-count", filter],
//     queryFn: () => getBookingsCount({ filter }),
//   });

//   let sortBy = null;
//   if (sortByRaw) {
//     const [field, direction] = sortByRaw.split("-");
//     sortBy = { field, direction };
//   }

//   let page = Number(searchParams.get("page")) || 1;
//   const pageCount = Math.ceil((bookingsCount ?? 0) / PAGE_SIZE);
//   if (page > pageCount || page < 1) {
//     page = 1;
//   }
//   const {
//     data: { data: bookings, count } = {},
//     isLoading,
//     error,
//   } = useQuery({
//     queryKey: ["bookings", filter, sortBy, page],
//     queryFn: () => getBookings({ filter, sortBy, page }),
//   });

//   if (page < pageCount) {
//     queryClient.prefetchQuery({
//       queryKey: ["bookings", filter, sortBy, page + 1],
//       queryFn: () => getBookings({ filter, sortBy, page: page + 1 }),
//     });
//   }
//   if (page > 1) {
//     queryClient.prefetchQuery({
//       queryKey: ["bookings", filter, sortBy, page - 1],
//       queryFn: () => getBookings({ filter, sortBy, page: page - 1 }),
//     });
//   }

//   return { bookings, count, isLoading, error };
// }
//
function useBookings() {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();

  const filterValue = searchParams.get("status");
  const sortByRaw = searchParams.get("sortBy");

  const filter = useMemo(
    () =>
      !filterValue || filterValue === "all"
        ? null
        : { field: "status", value: filterValue, method: "eq" },
    [filterValue],
  );

  const sortBy = useMemo(() => {
    if (!sortByRaw) return null;

    const [field, direction] = sortByRaw.split("-");
    return { field, direction };
  }, [sortByRaw]);

  const requestedPage = Number(searchParams.get("page")) || 1;

  // First: Get total count
  const { data: bookingsCount, isLoading: isCountLoading } = useQuery({
    queryKey: ["bookings-count", filter],
    queryFn: () => getBookingsCount({ filter }),
  });

  const pageCount = Math.ceil((bookingsCount ?? 0) / PAGE_SIZE);

  // Validate requested page
  const page =
    bookingsCount === undefined ||
    !Number.isInteger(requestedPage) ||
    requestedPage < 1
      ? 1
      : Math.min(requestedPage, Math.max(pageCount, 1));

  // Second: Fetch bookings
  const {
    data: { data: bookings } = {},
    isLoading: isBookingsLoading,
    error,
  } = useQuery({
    queryKey: ["bookings", filter, sortBy, page],
    queryFn: () => getBookings({ filter, sortBy, page }),
    enabled: bookingsCount !== undefined,
  });

  // Prefetch adjacent pages
  useEffect(() => {
    if (bookingsCount === undefined || pageCount === 0) return;

    if (page < pageCount) {
      queryClient.prefetchQuery({
        queryKey: ["bookings", filter, sortBy, page + 1],
        queryFn: () => getBookings({ filter, sortBy, page: page + 1 }),
      });
    }

    if (page > 1) {
      queryClient.prefetchQuery({
        queryKey: ["bookings", filter, sortBy, page - 1],
        queryFn: () => getBookings({ filter, sortBy, page: page - 1 }),
      });
    }
  }, [bookingsCount, page, pageCount, filter, sortBy, queryClient]);

  return {
    bookings,
    count: bookingsCount,
    isLoading: isCountLoading || isBookingsLoading,
    error,
  };
}
export default useBookings;
