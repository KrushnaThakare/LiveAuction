/** Serialize live auction write APIs so calling-bid and team assign never hit the DB in parallel. */

let tail = Promise.resolve();

export function enqueueAuctionMutation(run) {
  const next = tail.then(() => run());
  tail = next.then(
    () => undefined,
    () => undefined,
  );
  return next;
}