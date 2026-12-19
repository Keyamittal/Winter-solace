import { useState } from "react";
import { ROLE_PATHS } from "../data/roles";
import { AuthContext } from "../hooks/useAuth";

const ACTIVE_ROLE_KEY = "solace_active_role_v2";
const ACTIVE_USER_KEY = "solace_active_user_v2";
const USERS_KEY = "solace_users_v2";
const CONNECTIONS_KEY = "solace_connections_v2";

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

function makeId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function AuthProvider({ children }) {
  const [allUsers, setAllUsers] = useState(() => loadJson(USERS_KEY, []));
  const [activeUserId, setActiveUserId] = useState(() => {
    try {
      return localStorage.getItem(ACTIVE_USER_KEY) || null;
    } catch {
      return null;
    }
  });
  const [activeRoleKey, setActiveRoleKey] = useState(() => {
    try {
      const saved = localStorage.getItem(ACTIVE_ROLE_KEY);
      return saved && ROLE_PATHS.some((r) => r.key === saved) ? saved : null;
    } catch {
      return null;
    }
  });
  const [connections, setConnections] = useState(() =>
    loadJson(CONNECTIONS_KEY, [])
  );

  const user = allUsers.find((u) => u.id === activeUserId) || null;
  const effectiveRoleKey = activeRoleKey || user?.role || null;
  const activeRole =
    ROLE_PATHS.find((r) => r.key === effectiveRoleKey) || null;

  const persistUsers = (next) => {
    setAllUsers(next);
    saveJson(USERS_KEY, next);
  };

  const persistConnections = (next) => {
    setConnections(next);
    saveJson(CONNECTIONS_KEY, next);
  };

  const selectRole = (roleKey) => {
    const roleObj = ROLE_PATHS.find((r) => r.key === roleKey);
    if (!roleObj) return null;
    setActiveRoleKey(roleKey);
    try {
      localStorage.setItem(ACTIVE_ROLE_KEY, roleKey);
    } catch {
      // ignore
    }
    return roleObj;
  };

  const clearRole = () => {
    setActiveRoleKey(null);
    try {
      localStorage.removeItem(ACTIVE_ROLE_KEY);
    } catch {
      // ignore
    }
  };

  const createAccount = ({
    displayName,
    age,
    role,
    isElder: preferredElder,
    generalArea,
    language,
    bio,
  }) => {
    const numericAge = Number(age);
    const isElder =
      typeof preferredElder === "boolean"
        ? preferredElder
        : role === "elder";
    const chosenRole = isElder
      ? "elder"
      : role && role !== "elder"
        ? role
        : "donor";
    const roleMeta = ROLE_PATHS.find((r) => r.key === chosenRole) || ROLE_PATHS[0];

    const newUser = {
      id: makeId("usr"),
      displayName: (displayName || "").trim(),
      age: Number.isFinite(numericAge) && numericAge > 0 ? numericAge : null,
      isElder,
      generation: isElder ? "elder" : "young",
      role: roleMeta.key,
      roleLabel: roleMeta.roleLabel,
      homePath: roleMeta.homePath,
      generalArea: (generalArea || "North Ward").trim(),
      language: (language || "English").trim(),
      bio: (bio || "").trim(),
      privacySettings: { ...roleMeta.privacySettings },
      createdAt: new Date().toISOString(),
    };

    const nextUsers = [newUser, ...allUsers];
    persistUsers(nextUsers);
    setActiveUserId(newUser.id);
    setActiveRoleKey(newUser.role);
    try {
      localStorage.setItem(ACTIVE_USER_KEY, newUser.id);
      localStorage.setItem(ACTIVE_ROLE_KEY, newUser.role);
    } catch {
      // ignore
    }
    return newUser;
  };

  const switchUser = (userId) => {
    const found = allUsers.find((u) => u.id === userId);
    if (!found) return null;
    setActiveUserId(found.id);
    setActiveRoleKey(found.role);
    try {
      localStorage.setItem(ACTIVE_USER_KEY, found.id);
      localStorage.setItem(ACTIVE_ROLE_KEY, found.role);
    } catch {
      // ignore
    }
    return found;
  };

  const signInAs = (account) => {
    if (!account) return;
    if (account.id && allUsers.some((u) => u.id === account.id)) {
      switchUser(account.id);
      return;
    }
    createAccount(account);
  };

  const updateActiveProfile = (patch) => {
    if (!user) return;
    const nextUsers = allUsers.map((u) => {
      if (u.id !== user.id) return u;
      const nextAge =
        patch.age !== undefined
          ? patch.age === null || patch.age === ""
            ? null
            : Number(patch.age)
          : u.age;
      const isElder =
        typeof patch.isElder === "boolean" ? patch.isElder : u.isElder;
      return {
        ...u,
        ...patch,
        age: Number.isFinite(nextAge) && nextAge > 0 ? nextAge : null,
        isElder,
        generation: isElder ? "elder" : "young",
        privacySettings: patch.privacySettings
          ? { ...u.privacySettings, ...patch.privacySettings }
          : u.privacySettings,
      };
    });
    persistUsers(nextUsers);
  };

  const updatePrivacy = (patch) => {
    if (!user) return;
    updateActiveProfile({
      privacySettings: { ...user.privacySettings, ...patch },
    });
  };

  const updateDisplayName = (displayName) => {
    const clean = (displayName || "").trim();
    if (!clean) return;
    updateActiveProfile({ displayName: clean });
  };

  const sendConnectionRequest = (toId, preferredTime = "") => {
    if (!user || !toId || user.id === toId) return null;
    const existing = connections.find(
      (c) =>
        (c.fromId === user.id && c.toId === toId) ||
        (c.fromId === toId && c.toId === user.id)
    );
    if (existing) return existing;

    const newConn = {
      id: makeId("conn"),
      fromId: user.id,
      toId,
      preferredTime: (preferredTime || "").trim(),
      status: "pending",
      messages: [],
      createdAt: new Date().toISOString(),
    };
    persistConnections([newConn, ...connections]);
    return newConn;
  };

  const respondToConnection = (connId, action) => {
    if (action === "decline") {
      persistConnections(connections.filter((c) => c.id !== connId));
      return;
    }
    const next = connections.map((c) =>
      c.id === connId ? { ...c, status: "accepted" } : c
    );
    persistConnections(next);
  };

  const sendMessage = (connId, text) => {
    const clean = (text || "").trim();
    if (!user || !connId || !clean) return;
    const msg = {
      id: makeId("msg"),
      senderId: user.id,
      senderName: user.displayName,
      text: clean,
      createdAt: new Date().toISOString(),
    };
    const next = connections.map((c) =>
      c.id === connId ? { ...c, messages: [...(c.messages || []), msg] } : c
    );
    persistConnections(next);
  };

  const signOut = () => {
    setActiveUserId(null);
    clearRole();
    try {
      localStorage.removeItem(ACTIVE_USER_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        allUsers,
        connections,
        activeRole,
        activeRoleKey: effectiveRoleKey,
        rolePaths: ROLE_PATHS,
        selectRole,
        clearRole,
        createAccount,
        switchUser,
        signInAs,
        updateProfile: updateActiveProfile,
        updatePrivacy,
        updateDisplayName,
        sendConnectionRequest,
        respondToConnection,
        sendMessage,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
