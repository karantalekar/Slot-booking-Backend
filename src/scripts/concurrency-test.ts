import "dotenv/config";

interface Slot {
  id: string;
  title: string;
  capacity: number;
  bookedCount: number;
  remainingCapacity: number;
}

interface ApiResponse {
  message?: string;
  slots?: Slot[];
}

interface TestResult {
  status: number;
  body: ApiResponse;
}

const apiUrl = process.env.API_URL ?? "http://localhost:5000";

async function readResponse(response: Response): Promise<ApiResponse> {
  return (await response.json()) as ApiResponse;
}

async function getSlots(): Promise<Slot[]> {
  const response = await fetch(`${apiUrl}/slots`);
  if (!response.ok) throw new Error(`GET /slots failed with ${response.status}`);

  const body = await readResponse(response);
  if (!body.slots) throw new Error("GET /slots returned no slots array");
  return body.slots;
}

async function sendBookingRequest(slotId: string, userId: string): Promise<TestResult> {
  const response = await fetch(`${apiUrl}/slots/${slotId}/book`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId }),
  });

  return { status: response.status, body: await readResponse(response) };
}

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) throw new Error(`ASSERTION FAILED: ${message}`);
}

async function run(): Promise<void> {
  const initialSlots = await getSlots();
  const configuredSlotId = process.env.CONCURRENCY_SLOT_ID;
  const target = configuredSlotId
    ? initialSlots.find((slot) => slot.id === configuredSlotId)
    : initialSlots.find((slot) => slot.remainingCapacity > 0);

  if (!target) {
    throw new Error(
      configuredSlotId
        ? "CONCURRENCY_SLOT_ID was not found"
        : "No slot has remaining capacity. Run npm run seed first.",
    );
  }

  const requestCount = Math.max(20, target.remainingCapacity + 10);
  const runId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const results = await Promise.all(
    Array.from({ length: requestCount }, (_, index) =>
      sendBookingRequest(target.id, `concurrency-${runId}-${index}`),
    ),
  );

  const successfulBookings = results.filter(({ status }) => status === 201).length;
  const conflicts = results.filter(({ status }) => status === 409).length;
  const unexpected = results.filter(({ status }) => status !== 201 && status !== 409);
  const finalSlot = (await getSlots()).find((slot) => slot.id === target.id);

  if (!finalSlot) throw new Error("ASSERTION FAILED: target slot disappeared during the test");
  assert(unexpected.length === 0, `${unexpected.length} requests returned neither 201 nor 409`);
  assert(
    successfulBookings === target.remainingCapacity,
    `expected ${target.remainingCapacity} successes, received ${successfulBookings}`,
  );
  assert(
    finalSlot.bookedCount === target.bookedCount + successfulBookings,
    "bookedCount does not equal the number of committed bookings",
  );
  assert(finalSlot.bookedCount <= finalSlot.capacity, "slot capacity was exceeded");
  assert(conflicts === requestCount - successfulBookings, "conflict count is incorrect");

  console.log(`Slot: ${target.title} (${target.id})`);
  console.log(`Parallel requests: ${requestCount}`);
  console.log(`Created: ${successfulBookings}`);
  console.log(`Conflicts: ${conflicts}`);
  console.log(`Final occupancy: ${finalSlot.bookedCount}/${finalSlot.capacity}`);
  console.log("PASS: capacity was never exceeded and every committed booking was counted.");
}

run().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
