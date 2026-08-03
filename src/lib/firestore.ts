import {
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  arrayUnion,
  serverTimestamp,
  increment,
  Timestamp,
  writeBatch,
} from "firebase/firestore";
import { db } from "./firebase";
import {
  type Workspace,
  type Project,
  type Task,
  type Member,
  type StatusColumn,
  type Priority,
  type Subtask,
  DEFAULT_STATUSES,
  getAvatarColor,
  generateProjectKey,
} from "@/types";

// ── Workspace Operations ───────────────────────────────────────────────

/** Persist membership on the user doc so workspaces can be listed securely. */
export async function linkUserToWorkspace(
  userId: string,
  workspaceId: string,
): Promise<void> {
  const memberRef = doc(db, "workspaces", workspaceId, "members", userId);
  const memberSnap = await getDoc(memberRef);
  if (!memberSnap.exists()) return;

  await setDoc(
    doc(db, "users", userId),
    {
      workspaceIds: arrayUnion(workspaceId),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );

  if (!memberSnap.data().userId) {
    await updateDoc(memberRef, { userId });
  }

  if (typeof window !== "undefined") {
    window.localStorage.setItem("waypoint-last-workspace", workspaceId);
  }
}

async function fetchWorkspace(workspaceId: string): Promise<Workspace | null> {
  const wsSnap = await getDoc(doc(db, "workspaces", workspaceId));
  if (!wsSnap.exists()) return null;
  return { id: wsSnap.id, ...wsSnap.data() } as Workspace;
}

/** Workspaces the user owns or is linked to. */
export async function getUserWorkspaces(userId: string): Promise<Workspace[]> {
  const byId = new Map<string, Workspace>();

  const add = (ws: Workspace | null) => {
    if (ws) byId.set(ws.id, ws);
  };

  // 1) Owned workspaces (covers legacy creator workspaces)
  const ownedSnap = await getDocs(
    query(collection(db, "workspaces"), where("ownerId", "==", userId)),
  );
  for (const d of ownedSnap.docs) {
    add({ id: d.id, ...d.data() } as Workspace);
    void linkUserToWorkspace(userId, d.id).catch(() => {});
  }

  // 2) Linked workspace ids on user profile (covers joined-as-member)
  const userSnap = await getDoc(doc(db, "users", userId));
  const linkedIds = (userSnap.data()?.workspaceIds as string[] | undefined) || [];
  await Promise.all(
    linkedIds.map(async (id) => {
      if (byId.has(id)) return;
      add(await fetchWorkspace(id));
    }),
  );

  // 3) Last-opened workspace fallback
  if (byId.size === 0 && typeof window !== "undefined") {
    const lastId = window.localStorage.getItem("waypoint-last-workspace");
    if (lastId) {
      const memberSnap = await getDoc(
        doc(db, "workspaces", lastId, "members", userId),
      );
      if (memberSnap.exists()) {
        await linkUserToWorkspace(userId, lastId);
        add(await fetchWorkspace(lastId));
      }
    }
  }

  return Array.from(byId.values()).sort((a, b) =>
    (a.name || "").localeCompare(b.name || ""),
  );
}

/**
 * Returns the first workspace id the user belongs to, or null.
 */
export async function findFirstUserWorkspaceId(
  userId: string,
): Promise<string | null> {
  const workspaces = await getUserWorkspaces(userId);
  return workspaces[0]?.id ?? null;
}

export async function createWorkspace(
  userId: string,
  userEmail: string,
  userName: string,
  workspaceName: string,
): Promise<string> {
  const wsRef = await addDoc(collection(db, "workspaces"), {
    name: workspaceName,
    planTier: "Starter",
    createdAt: serverTimestamp(),
    ownerId: userId,
  });

  // Add creator as owner member
  await setDoc(doc(db, "workspaces", wsRef.id, "members", userId), {
    userId,
    role: "owner",
    displayName: userName || userEmail.split("@")[0],
    email: userEmail,
    avatarColor: getAvatarColor(userId),
    joinedAt: serverTimestamp(),
  });

  await linkUserToWorkspace(userId, wsRef.id);

  return wsRef.id;
}

export async function updateWorkspace(
  workspaceId: string,
  data: Partial<Workspace>,
) {
  const { id, ...updateData } = data as Record<string, unknown>;
  await updateDoc(doc(db, "workspaces", workspaceId), updateData);
}

export async function deleteWorkspace(workspaceId: string) {
  await deleteDoc(doc(db, "workspaces", workspaceId));
}

// ── Member Operations ──────────────────────────────────────────────────

export async function addMember(
  workspaceId: string,
  userId: string,
  email: string,
  displayName: string,
  role: "owner" | "admin" | "member" = "member",
) {
  await setDoc(doc(db, "workspaces", workspaceId, "members", userId), {
    userId,
    role,
    displayName: displayName || email.split("@")[0],
    email,
    avatarColor: getAvatarColor(userId),
    joinedAt: serverTimestamp(),
  });
}

export async function updateMemberRole(
  workspaceId: string,
  userId: string,
  role: "owner" | "admin" | "member",
) {
  await updateDoc(doc(db, "workspaces", workspaceId, "members", userId), {
    role,
  });
}

export async function removeMember(workspaceId: string, userId: string) {
  await deleteDoc(doc(db, "workspaces", workspaceId, "members", userId));
}

// ── Invite Link Operations ─────────────────────────────────────────────

export async function createInviteLink(
  workspaceId: string,
  createdBy: string,
  expiresInDays: number = 7,
): Promise<string> {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + expiresInDays);

  const inviteRef = await addDoc(
    collection(db, "workspaces", workspaceId, "inviteLinks"),
    {
      createdBy,
      createdAt: serverTimestamp(),
      expiresAt: Timestamp.fromDate(expiresAt),
      revoked: false,
    },
  );

  return inviteRef.id;
}

export async function revokeInviteLink(workspaceId: string, tokenId: string) {
  await updateDoc(doc(db, "workspaces", workspaceId, "inviteLinks", tokenId), {
    revoked: true,
  });
}

// ── Project Operations ─────────────────────────────────────────────────

export async function createProject(
  workspaceId: string,
  data: {
    name: string;
    description?: string;
    color: string;
    createdBy: string;
  },
): Promise<string> {
  const key = generateProjectKey(data.name);
  const projectRef = await addDoc(
    collection(db, "workspaces", workspaceId, "projects"),
    {
      name: data.name,
      key,
      description: data.description || "",
      color: data.color,
      archived: false,
      createdAt: serverTimestamp(),
      createdBy: data.createdBy,
      taskCounter: 0,
      statuses: DEFAULT_STATUSES,
    },
  );
  return projectRef.id;
}

export async function updateProject(
  workspaceId: string,
  projectId: string,
  data: Partial<Project>,
) {
  const { id, ...updateData } = data as Record<string, unknown>;
  await updateDoc(
    doc(db, "workspaces", workspaceId, "projects", projectId),
    updateData,
  );
}

export async function deleteProject(workspaceId: string, projectId: string) {
  await deleteDoc(doc(db, "workspaces", workspaceId, "projects", projectId));
}

// ── Task Operations ────────────────────────────────────────────────────

export async function createTask(
  workspaceId: string,
  projectId: string,
  data: {
    title: string;
    description?: string;
    status: string;
    assigneeId?: string | null;
    priority?: Priority;
    dueDate?: Date | null;
    labels?: string[];
    createdBy: string;
  },
): Promise<string> {
  // Increment task counter
  const projectRef = doc(db, "workspaces", workspaceId, "projects", projectId);
  await updateDoc(projectRef, { taskCounter: increment(1) });

  // Get updated counter
  const projectSnap = await getDoc(projectRef);
  const projectData = projectSnap.data();
  const counter = projectData?.taskCounter || 1;
  const displayId = `${projectData?.key || "TSK"}-${counter}`;

  // Get max order for this status (client-side to avoid composite index requirement)
  const tasksSnap = await getDocs(
    collection(db, "workspaces", workspaceId, "projects", projectId, "tasks"),
  );
  const maxOrder = tasksSnap.docs
    .filter((d) => d.data().status === data.status)
    .reduce((max, d) => Math.max(max, d.data().order || 0), 0);

  const taskRef = await addDoc(
    collection(db, "workspaces", workspaceId, "projects", projectId, "tasks"),
    {
      displayId,
      title: data.title,
      description: data.description || "",
      status: data.status,
      order: maxOrder + 1,
      assigneeId: data.assigneeId || null,
      priority: data.priority || "none",
      labels: data.labels || [],
      dueDate: data.dueDate ? Timestamp.fromDate(data.dueDate) : null,
      createdAt: serverTimestamp(),
      createdBy: data.createdBy,
      updatedAt: serverTimestamp(),
      subtasks: [],
    },
  );

  // Create activity log entry
  await addDoc(
    collection(
      db,
      "workspaces",
      workspaceId,
      "projects",
      projectId,
      "tasks",
      taskRef.id,
      "activity",
    ),
    {
      type: "created",
      actorId: data.createdBy,
      meta: {},
      createdAt: serverTimestamp(),
    },
  );

  return taskRef.id;
}

export async function updateTask(
  workspaceId: string,
  projectId: string,
  taskId: string,
  data: Partial<Task>,
  actorId?: string,
  activityType?: string,
  activityMeta?: Record<string, unknown>,
) {
  const { id, projectName, projectColor, ...updateData } = data as Record<
    string,
    unknown
  >;
  await updateDoc(
    doc(db, "workspaces", workspaceId, "projects", projectId, "tasks", taskId),
    { ...updateData, updatedAt: serverTimestamp() },
  );

  // Log activity if provided
  if (actorId && activityType) {
    await addDoc(
      collection(
        db,
        "workspaces",
        workspaceId,
        "projects",
        projectId,
        "tasks",
        taskId,
        "activity",
      ),
      {
        type: activityType,
        actorId,
        meta: activityMeta || {},
        createdAt: serverTimestamp(),
      },
    );
  }
}

export async function deleteTask(
  workspaceId: string,
  projectId: string,
  taskId: string,
) {
  await deleteDoc(
    doc(db, "workspaces", workspaceId, "projects", projectId, "tasks", taskId),
  );
}

export async function reorderTasks(
  workspaceId: string,
  projectId: string,
  taskOrders: { taskId: string; order: number; status?: string }[],
) {
  const batch = writeBatch(db);
  for (const { taskId, order, status } of taskOrders) {
    const taskRef = doc(
      db,
      "workspaces",
      workspaceId,
      "projects",
      projectId,
      "tasks",
      taskId,
    );
    const updateData: Record<string, unknown> = {
      order,
      updatedAt: serverTimestamp(),
    };
    if (status !== undefined) {
      updateData.status = status;
    }
    batch.update(taskRef, updateData);
  }
  await batch.commit();
}

// ── Comment Operations ─────────────────────────────────────────────────

export async function addComment(
  workspaceId: string,
  projectId: string,
  taskId: string,
  authorId: string,
  text: string,
) {
  await addDoc(
    collection(
      db,
      "workspaces",
      workspaceId,
      "projects",
      projectId,
      "tasks",
      taskId,
      "comments",
    ),
    {
      authorId,
      text,
      createdAt: serverTimestamp(),
    },
  );

  // Log activity
  await addDoc(
    collection(
      db,
      "workspaces",
      workspaceId,
      "projects",
      projectId,
      "tasks",
      taskId,
      "activity",
    ),
    {
      type: "comment",
      actorId: authorId,
      meta: { text: text.slice(0, 100) },
      createdAt: serverTimestamp(),
    },
  );
}

export async function deleteComment(
  workspaceId: string,
  projectId: string,
  taskId: string,
  commentId: string,
) {
  await deleteDoc(
    doc(
      db,
      "workspaces",
      workspaceId,
      "projects",
      projectId,
      "tasks",
      taskId,
      "comments",
      commentId,
    ),
  );
}
