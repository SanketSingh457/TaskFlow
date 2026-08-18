const baseUrl = process.env.E2E_API_URL ?? "http://127.0.0.1:4000/api";

interface Result<T> {
  status: number;
  body: T;
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  token?: string
): Promise<Result<T>> {
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  const body = response.status === 204 ? null : await response.json();
  return { status: response.status, body: body as T };
}

function expect(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(`E2E assertion failed: ${message}`);
}

async function run(): Promise<void> {
  const unique = Date.now();
  const credentials = {
    name: "E2E Owner",
    email: `owner-${unique}@taskflow.test`,
    password: "FlowTest9A",
  };
  const register = await request<any>("/auth/register", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
  expect(register.status === 201, "owner registration should return 201");
  const token = register.body.data.token as string;

  const taskPayload = {
    title: "Ship verified assignment",
    description: "Exercise the complete API lifecycle",
    scheduledAt: new Date(Date.now() + 60_000).toISOString(),
    deadline: new Date(Date.now() + 86_400_000).toISOString(),
    priority: "urgent",
    category: "Assignment",
    tags: ["e2e", "release"],
  };
  const created = await request<any>(
    "/tasks",
    {
      method: "POST",
      body: JSON.stringify(taskPayload),
    },
    token
  );
  expect(created.status === 201, "task creation should return 201");
  const taskId = created.body.data.task.id as string;

  const listed = await request<any>(
    "/tasks?sortBy=smart&status=pending",
    {},
    token
  );
  expect(
    listed.status === 200 && listed.body.data?.tasks?.length === 1,
    `owner should list the task (status ${listed.status}: ${JSON.stringify(
      listed.body
    )})`
  );

  const updated = await request<any>(
    `/tasks/${taskId}`,
    {
      method: "PATCH",
      body: JSON.stringify({ ...taskPayload, title: "Ship the working APK" }),
    },
    token
  );
  expect(
    updated.body.data.task.title === "Ship the working APK",
    "task title should update"
  );

  const toggled = await request<any>(
    `/tasks/${taskId}/toggle`,
    { method: "PATCH" },
    token
  );
  expect(
    toggled.body.data.task.completed === true,
    "task should toggle to completed"
  );

  const stats = await request<any>("/tasks/stats", {}, token);
  expect(
    stats.body.data.stats.completed === 1,
    "completed total should be updated"
  );

  const secondUser = await request<any>("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      name: "E2E Other",
      email: `other-${unique}@taskflow.test`,
      password: "FlowTest9B",
    }),
  });
  const secondToken = secondUser.body.data.token as string;
  const isolated = await request<any>(`/tasks/${taskId}`, {}, secondToken);
  expect(
    isolated.status === 404,
    "another user must not access the owner task"
  );

  const removed = await request<null>(
    `/tasks/${taskId}`,
    { method: "DELETE" },
    token
  );
  expect(removed.status === 204, "owner should delete the task");

  console.log(
    "E2E PASS: auth, create, list, smart sort, update, toggle, stats, isolation, delete"
  );
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
