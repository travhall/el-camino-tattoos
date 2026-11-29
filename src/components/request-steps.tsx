/**
 * "What happens next" for the request form, under it on the contact page:
 * read once the form is filled in, without standing between the last field
 * and Send. An ordered list, so the order is in the markup as well as the
 * gold numbers. The deposit step is left out when no amount is set (Shop →
 * Hours & booking).
 */
export function RequestSteps({
  depositAmount,
}: {
  depositAmount?: number | null;
}) {
  const steps = [
    "Send your request. It doesn’t book anything yet.",
    "We reply to set up a free consult: design, size and price.",
    ...(depositAmount
      ? [`A $${depositAmount} deposit holds your appointment.`]
      : []),
  ];
  return (
    <section aria-labelledby="request-next" className="request-next">
      <h2 id="request-next" className="request-next__heading">
        What happens next
      </h2>
      <ol className="request-steps">
        {steps.map((step, index) => (
          <li key={step} className="request-steps__item">
            <span className="request-steps__number" aria-hidden="true">
              {index + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
