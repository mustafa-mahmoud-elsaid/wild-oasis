import styled from "styled-components";
import BookingDataBox from "../../features/bookings/BookingDataBox";

import Row from "../../ui/Row";
import Checkbox from "../../ui/Checkbox";
import Heading from "../../ui/Heading";
import ButtonGroup from "../../ui/ButtonGroup";
import Button from "../../ui/Button";
import ButtonText from "../../ui/ButtonText";

import { useMoveBack } from "../../hooks/useMoveBack";
import useBooking from "../bookings/useBooking";
import Spinner from "../../ui/Spinner";
import { useState } from "react";
import { useEffect } from "react";
import useCheckin from "./useCheckin";
import { formatCurrency } from "../../utils/helpers";
import { useSettings } from "../settings/useSettings";

const Box = styled.div`
  /* Box */
  background-color: var(--color-grey-0);
  border: 1px solid var(--color-grey-100);
  border-radius: var(--border-radius-md);
  padding: 2.4rem 4rem;
`;
const Strong = styled.span`
  font-weight: 600;
`;
function CheckinBooking() {
  const [confirmPaid, setConfirmPaid] = useState(false);
  const [addBreakfast, setAddBreakfast] = useState(false);

  const moveBack = useMoveBack();

  const { booking, isLoading: isLoadingBooking } = useBooking();
  const { checkin, isCheckingin } = useCheckin();
  const { settings, isLoading: isLoadingSettings } = useSettings();

  useEffect(() => setConfirmPaid(booking?.isPaid ?? false), [booking]);
  if (isLoadingBooking || isLoadingSettings) return <Spinner />;
  const {
    id: bookingId,
    Guests: guests,
    totalPrice,
    numGuests,
    hasBreakfast,
    numNights,
  } = booking;

  const optionalBreakfatPrice = numNights * numGuests * settings.breakfastPrice;

  function handleCheckin() {
    if (!confirmPaid) return;
    if (addBreakfast) {
      checkin?.({
        bookingId,
        breakfast: {
          hasBreakfast: true,
          extrasPrice: optionalBreakfatPrice,
          totalPrice: totalPrice + optionalBreakfatPrice,
        },
      });
    } else {
      checkin?.({ bookingId });
    }
  }
  return (
    <>
      <Row type="horizontal">
        <Heading as="h1">Check in booking #{bookingId}</Heading>
        <ButtonText onClick={moveBack}>&larr; Back</ButtonText>
      </Row>

      <BookingDataBox booking={booking} />
      {!hasBreakfast && (
        <Box
          checked={addBreakfast}
          onChange={() => {
            setAddBreakfast((add) => !add);
            setConfirmPaid(false);
          }}
          id="breakfast"
        >
          <Checkbox>
            Want to add brakfast for
            <Strong>{formatCurrency(optionalBreakfatPrice)}</Strong>?
          </Checkbox>
        </Box>
      )}
      <Box>
        <Checkbox
          checked={confirmPaid}
          id="confirm"
          onChange={() => setConfirmPaid((confirm) => !confirm)}
          disabled={confirmPaid || isCheckingin}
        >
          I confirm that <Strong>{guests.fullName}</Strong> has paid the total
          amount of{" "}
          <Strong>
            {!addBreakfast
              ? formatCurrency(totalPrice)
              : `${formatCurrency(totalPrice + optionalBreakfatPrice)} (${formatCurrency(totalPrice)} + ${formatCurrency(optionalBreakfatPrice)})`}
          </Strong>
        </Checkbox>
      </Box>
      <ButtonGroup>
        <Button onClick={handleCheckin} disabled={!confirmPaid || isCheckingin}>
          Check in booking #{bookingId}
        </Button>
        <Button variation="secondary" onClick={moveBack}>
          Back
        </Button>
      </ButtonGroup>
    </>
  );
}

export default CheckinBooking;
